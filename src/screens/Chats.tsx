import { useNavigate } from "react-router-dom"
import { useEffect, useState } from 'react';
import { Trash2, MoreVertical, Loader2, MessageSquare, WifiOff, Check } from "lucide-react";
import api from "../services/api";
import { useChatStore, useAuthStore } from "../components/state";

// How many delete requests to run at once during a bulk delete
const DELETE_BATCH_SIZE = 5;

// Firestore Timestamp | Date | number | null -> "5 minutes ago", "Yesterday", "12 Mar 2026"
const formatChatTime = (ts: any): string => {
    if (!ts) return "Just now"; // serverTimestamp is null until the write is confirmed
    const date: Date =
        typeof ts.toDate === "function" ? ts.toDate()
        : ts.seconds ? new Date(ts.seconds * 1000)
        : new Date(ts);
    if (isNaN(date.getTime())) return "";

    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 60) return "Just now";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins} ${mins === 1 ? "minute" : "minutes"} ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} ${hrs === 1 ? "hour" : "hours"} ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
    });
};

const textButton = "h-9 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors hover:bg-black/[0.05] dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 disabled:opacity-40 disabled:cursor-not-allowed";

const Chats = () => {
    const fetchAllSessions = useChatStore((state) => state.fetchAllSessions);
    const isInitialLoading = useChatStore((state) => state.isInitialLoading);
    const sessions = useChatStore((state) => state.sessions);
    const setActiveSessionId = useChatStore((state) => state.setActiveSessionId);
    const { userInfo } = useAuthStore();
    const navigate = useNavigate();
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // Selection mode
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    // Modal State: the ids awaiting confirmation (one or many)
    const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    // Count only ids that still exist (a chat may be removed from another device)
    const selected = sessions.filter((s) => selectedIds.has(s.id)).map((s) => s.id);
    const allSelected = sessions.length > 0 && selected.length === sessions.length;

    // Paid-only page: free users who type /chats in the URL are sent to the upgrade page.
    // Only redirects once userInfo has loaded, so paid users aren't bounced while it's still null.
    const isPaid = ["ACTIVE", "COMPLETED"].includes(String(userInfo?.subscription_status ?? "").trim().toUpperCase());
    useEffect(() => {
        if (userInfo && !isPaid) navigate("/subscription", { replace: true });
    }, [userInfo, isPaid, navigate]);

    // Track online/offline status
    useEffect(() => {
        const handleStatusChange = () => setIsOnline(navigator.onLine);
        window.addEventListener('online', handleStatusChange);
        window.addEventListener('offline', handleStatusChange);
        return () => {
            window.removeEventListener('online', handleStatusChange);
            window.removeEventListener('offline', handleStatusChange);
        }
    }, []);

    // Fetch sessions on mount
    useEffect(() => {
        const unsubscribe = fetchAllSessions();
        return unsubscribe;
    }, [fetchAllSessions]);

    const exitSelection = () => {
        setIsSelecting(false);
        setSelectedIds(new Set());
    };

    const closeModal = () => {
        if (isDeleting) return;
        setPendingDelete(null);
        setDeleteError(null);
    };

    // Escape closes the modal first, then the row menu / selection mode
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            if (pendingDelete) return closeModal();
            setActiveChatId(null);
            exitSelection();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [pendingDelete, isDeleting]);

    const toggleSelected = (id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleRowClick = (id: string) => {
        if (isSelecting) return toggleSelected(id);
        setActiveSessionId(id);
        navigate("/");
    };

    const confirmDelete = async () => {
        if (!pendingDelete) return;
        setIsDeleting(true);
        setDeleteError(null);

        const failed: string[] = [];
        for (let i = 0; i < pendingDelete.length; i += DELETE_BATCH_SIZE) {
            const batch = pendingDelete.slice(i, i + DELETE_BATCH_SIZE);
            const results = await Promise.allSettled(
                batch.map((id) => api.delete(`/delete_session/${id}`))
            );
            results.forEach((result, index) => {
                if (result.status === "rejected") {
                    console.error("Failed to delete chat", batch[index], result.reason);
                    failed.push(batch[index]);
                }
            });
        }

        // Only clear the open chat if it was one of those deleted
        const activeId = useChatStore.getState().sessionId;
        if (pendingDelete.includes(activeId) && !failed.includes(activeId)) {
            setActiveSessionId("");
        }
        setIsDeleting(false);

        // The onSnapshot listener removes deleted chats from the list automatically
        if (failed.length === 0) {
            setPendingDelete(null);
            exitSelection();
        } else {
            // Keep the failures so the user can retry just those
            setPendingDelete(failed);
            if (isSelecting) setSelectedIds(new Set(failed));
            setDeleteError(
                `Couldn't delete ${failed.length} ${failed.length === 1 ? "chat" : "chats"}. Check your connection and try again.`
            );
        }
    };

    const deleteCount = pendingDelete?.length ?? 0;

    return (
        <div className="flex-1 w-full bg-[#FAF9F5] dark:bg-[#09090b] overflow-y-auto h-full px-4 md:px-8 py-6 md:py-10 custom-scrollbar relative text-left">

            {/* Invisible overlay to catch clicks outside the context menu dropdown */}
            {activeChatId && (
                <div className="fixed inset-0 z-30" onClick={() => setActiveChatId(null)} aria-hidden="true" />
            )}

            <div className="max-w-4xl mx-auto flex flex-col">

                {/* Toolbar: sticks to the top so Delete stays reachable in long lists */}
                <div className="sticky -top-6 md:-top-10 z-20 flex items-center justify-between gap-2 min-h-[52px] mb-3 bg-[#FAF9F5] dark:bg-[#09090b]">
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400" aria-live="polite">
                        {isSelecting
                            ? `${selected.length} selected`
                            : isOnline && !isInitialLoading && sessions.length > 0
                                ? `${sessions.length} ${sessions.length === 1 ? 'conversation' : 'conversations'}`
                                : 'Access and manage your previous conversations.'}
                    </p>

                    {sessions.length > 0 && (
                        <div className="flex items-center gap-1 shrink-0 text-gray-700 dark:text-gray-300">
                            {isSelecting ? (
                                <>
                                    <button
                                        className={textButton}
                                        onClick={() => setSelectedIds(allSelected ? new Set() : new Set(sessions.map((s) => s.id)))}
                                    >
                                        {allSelected ? "Clear all" : "Select all"}
                                    </button>
                                    <button
                                        className={`${textButton} !text-red-600 dark:!text-red-400 flex items-center gap-1.5`}
                                        disabled={selected.length === 0 || !isOnline}
                                        onClick={() => setPendingDelete(selected)}
                                    >
                                        <Trash2 size={16} strokeWidth={1.75} />
                                        Delete
                                    </button>
                                    <button className={textButton} onClick={exitSelection}>Cancel</button>
                                </>
                            ) : (
                                <button
                                    className={textButton}
                                    onClick={() => {
                                        setActiveChatId(null);
                                        setIsSelecting(true);
                                    }}
                                >
                                    Select
                                </button>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex flex-col pb-20">
                    {sessions.length > 0 && (
                    <div className="flex flex-col rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5">
                    {sessions.map((item) => {
                        const isChecked = selectedIds.has(item.id);
                        return (
                        <div
                            key={item.id}
                            role={isSelecting ? "checkbox" : "button"}
                            aria-checked={isSelecting ? isChecked : undefined}
                            tabIndex={0}
                            onClick={() => handleRowClick(item.id)}
                            onKeyDown={(e) => {
                                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    handleRowClick(item.id);
                                }
                            }}
                            className={`relative flex flex-row items-center gap-3 pl-4 pr-2 py-3 min-h-[64px] first:rounded-t-xl last:rounded-b-xl cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/40 ${
                                isSelecting && isChecked
                                    ? 'bg-violet-50 dark:bg-violet-500/10'
                                    : 'hover:bg-black/[0.03] dark:hover:bg-white/10'
                            }`}
                        >
                            {isSelecting && (
                                <span
                                    aria-hidden="true"
                                    className={`flex items-center justify-center shrink-0 w-5 h-5 rounded-md border ${
                                        isChecked
                                            ? 'bg-violet-600 border-violet-600 text-white'
                                            : 'border-black/25 dark:border-white/25'
                                    }`}
                                >
                                    {isChecked && <Check size={14} strokeWidth={3} />}
                                </span>
                            )}

                            {/* Title + time */}
                            <div className="flex flex-col flex-1 min-w-0">
                                <span className="text-gray-900 dark:text-gray-100 font-medium text-sm sm:text-[15px] truncate">
                                    {item.title || "New Conversation"}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    {formatChatTime(item.created_at)}
                                </span>
                            </div>

                            {/* Options menu (hidden while selecting) */}
                            {!isSelecting && (
                            <div className="relative shrink-0">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveChatId(activeChatId === item.id ? null : item.id);
                                    }}
                                    aria-label="Chat options"
                                    aria-haspopup="menu"
                                    aria-expanded={activeChatId === item.id}
                                    className={`p-2 rounded-lg transition-colors focus:outline-none ${
                                        activeChatId === item.id
                                        ? 'bg-black/[0.06] dark:bg-white/15 text-gray-900 dark:text-white'
                                        : 'text-gray-500 dark:text-gray-400 hover:bg-black/[0.05] dark:hover:bg-white/10'
                                    }`}
                                >
                                    <MoreVertical size={18} />
                                </button>

                                {activeChatId === item.id && (
                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute top-full right-0 mt-1 w-44 bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 z-50 p-1.5 animate-in fade-in zoom-in-95 duration-100 origin-top-right"
                                    >
                                        <button
                                            onClick={() => {
                                                setPendingDelete([item.id]);
                                                setActiveChatId(null);
                                            }}
                                            className="w-full flex items-center justify-start gap-3 h-9 px-3 rounded-lg text-xs sm:text-sm text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                        >
                                            <Trash2 size={16} strokeWidth={1.75} />
                                            <span>Delete chat</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                            )}
                        </div>
                        );
                    })}
                    </div>
                    )}

                    {/* Loading State */}
                    {isOnline && isInitialLoading && (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <Loader2 size={28} className="animate-spin text-violet-600 dark:text-violet-400" />
                            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Loading conversations...</p>
                        </div>
                    )}

                    {/* Offline State */}
                    {!isOnline && (
                        <div className="flex flex-col items-center justify-center py-20 gap-2 text-center px-4">
                            <WifiOff size={28} strokeWidth={1.75} className="text-gray-400 mb-1" />
                            <h3 className="text-gray-900 dark:text-white font-semibold !text-sm sm:!text-base">You are offline</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-sm">Please check your internet connection to view or manage your conversations.</p>
                        </div>
                    )}

                    {/* Empty State */}
                    {isOnline && !isInitialLoading && sessions.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 gap-2 text-center px-4">
                            <MessageSquare size={28} strokeWidth={1.75} className="text-gray-400 mb-1" />
                            <h3 className="text-gray-900 dark:text-white font-semibold !text-sm sm:!text-base">No conversations yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-sm">Your saved chats will show up here. Start a new conversation!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* --- CONFIRMATION MODAL --- */}
            {pendingDelete && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 animate-in fade-in duration-200"
                    onClick={closeModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in zoom-in-95 duration-200 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="!text-base sm:!text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {deleteCount === 1 ? "Delete chat?" : `Delete ${deleteCount} chats?`}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {deleteCount === 1 ? "This conversation" : "These conversations"} will be permanently deleted. You won't be able to recover {deleteCount === 1 ? "it" : "them"} later.
                        </p>
                        {deleteError && (
                            <p role="alert" className="mt-3 text-xs sm:text-sm text-red-600 dark:text-red-400">{deleteError}</p>
                        )}

                        <div className="flex items-center justify-end gap-2 mt-6">
                            <button
                                disabled={isDeleting}
                                onClick={closeModal}
                                className="h-10 px-4 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 border border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={isDeleting}
                                onClick={confirmDelete}
                                className="flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-medium text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-lg transition-all disabled:opacity-50 min-w-[96px]"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        Deleting
                                    </>
                                ) : (
                                    'Delete'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chats;
