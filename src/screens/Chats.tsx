import { useNavigate } from "react-router-dom"
import { useEffect, useState } from 'react';
import { Trash2, MoreVertical, Loader2, MessageSquare, WifiOff } from "lucide-react";
import api from "../services/api";
import { useChatStore, useAuthStore } from "../components/state";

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

const Chats = () => {
    const fetchAllSessions = useChatStore((state) => state.fetchAllSessions);
    const isInitialLoading = useChatStore((state) => state.isInitialLoading);
    const sessions = useChatStore((state) => state.sessions);
    const setActiveSessionId = useChatStore((state) => state.setActiveSessionId);
    const reset = useChatStore((state) => state.reset);
    const { userInfo } = useAuthStore();
    const navigate = useNavigate();
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // Modal State
    const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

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

    // Close the row menu / modal with Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setActiveChatId(null);
                if (!isDeleting) setSessionToDelete(null);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isDeleting]);

    const handleOpenChat = (id: string) => {
        setActiveSessionId(id);
        navigate("/");
    };

    const confirmDelete = async () => {
        if (!sessionToDelete) return;
        setIsDeleting(true);

        try {
            await api.delete(`/delete_session/${sessionToDelete}`);
            reset();
            setSessionToDelete(null);
            // The Firebase onSnapshot listener in Zustand will automatically 
            // remove this chat from the list without needing a manual refetch!
        } catch (error) {
            console.error("Failed to delete chat", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="flex-1 w-full bg-[#FAF9F5] dark:bg-[#09090b] overflow-y-auto h-full px-4 md:px-8 py-6 md:py-10 custom-scrollbar relative text-left">

            {/* Invisible overlay to catch clicks outside the context menu dropdown */}
            {activeChatId && (
                <div 
                    className="fixed inset-0 z-30" 
                    onClick={() => setActiveChatId(null)} 
                    aria-hidden="true"
                />
            )}

            <div className="max-w-4xl mx-auto flex flex-col">

                {/* Subtitle */}
                <div className="mb-6">
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                        {isOnline && !isInitialLoading && sessions.length > 0
                            ? `${sessions.length} ${sessions.length === 1 ? 'conversation' : 'conversations'}`
                            : 'Access and manage your previous conversations.'}
                    </p>
                </div>

                <div className="flex flex-col pb-20">
                    {sessions.length > 0 && (
                    <div className="flex flex-col rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/5">
                    {sessions.map((item) => (
                        <div
                            key={item.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleOpenChat(item.id)}
                            onKeyDown={(e) => {
                                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    handleOpenChat(item.id);
                                }
                            }}
                            className="relative flex flex-row justify-between items-center gap-3 pl-4 pr-2 py-3 first:rounded-t-xl last:rounded-b-xl hover:bg-black/[0.03] dark:hover:bg-white/10 cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/40"
                        >
                            {/* Title + time */}
                            <div className="flex flex-col flex-1 min-w-0">
                                <span className="text-gray-900 dark:text-gray-100 font-medium text-sm sm:text-[15px] truncate">
                                    {item.title || "New Conversation"}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    {formatChatTime(item.created_at)}
                                </span>
                            </div>

                            {/* Options menu */}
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
                                                setSessionToDelete(item.id);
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
                        </div>
                    ))}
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
            {sessionToDelete && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 animate-in fade-in duration-200"
                    onClick={() => { if (!isDeleting) setSessionToDelete(null); }}
                >
                    <div 
                        role="dialog"
                        aria-modal="true"
                        className="bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in zoom-in-95 duration-200 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="!text-base sm:!text-lg font-semibold text-gray-900 dark:text-white mb-2">Delete chat?</h3>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            This conversation will be permanently deleted. You won't be able to recover it later.
                        </p>

                        <div className="flex items-center justify-end gap-2 mt-6">
                            <button
                                disabled={isDeleting}
                                onClick={() => setSessionToDelete(null)}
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
