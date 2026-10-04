import { useNavigate } from "react-router-dom"
import { useEffect, useState } from 'react';
import { Trash2, MoreVertical, Loader2, MessageSquare, WifiOff, AlertCircle } from "lucide-react";
import api from "../services/api";
import { useChatStore } from "../components/state";

const Chats = () => {
    const fetchAllSessions = useChatStore((state) => state.fetchAllSessions);
    const isInitialLoading = useChatStore((state) => state.isInitialLoading);
    const sessions = useChatStore((state) => state.sessions);
    const setActiveSessionId = useChatStore((state) => state.setActiveSessionId);
    const reset = useChatStore((state) => state.reset);
    const navigate = useNavigate();
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // Modal State
    const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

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
        <div className="flex-1 w-full bg-white dark:bg-[#09090b] overflow-y-auto h-full px-4 py-6 md:py-10 custom-scrollbar font-sans relative">

            {/* Invisible overlay to catch clicks outside the context menu dropdown */}
            {activeChatId && (
                <div 
                    className="fixed inset-0 z-30" 
                    onClick={() => setActiveChatId(null)} 
                    aria-hidden="true"
                />
            )}

            <div className="max-w-4xl mx-auto flex flex-col h-full">

                <div className="mb-6 px-2">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Chat History</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Access and manage your previous conversations.</p>
                </div>

                <div className="flex flex-col gap-3 pb-20">
                    {sessions.map((item) => (
                        <div
                            key={item.id}
                            className="group flex flex-row justify-between items-center px-4 py-3.5 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:shadow-md dark:hover:bg-white/10 transition-all duration-200"
                        >
                            {/* Chat Title & ID Details */}
                            <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
                                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center shrink-0">
                                    <MessageSquare size={16} className="text-gray-500 dark:text-gray-400" />
                                </div>
                                <div className="flex flex-col truncate">
                                    {/* UPDATED: Now renders the generated title with a fallback */}
                                    <span className="text-gray-900 dark:text-gray-100 font-medium text-sm md:text-base truncate block">
                                        {item.title || "New Conversation"}
                                    </span>
                                    {/* UPDATED: Keeps the ID as a subtle reference underneath */}
                                    {/*<span className="text-xs text-gray-400 dark:text-gray-500 truncate block mt-0.5">
                                        ID: {item.id}
                                    </span>*/}
                                </div>
                            </div>

                            {/* Action Button Area */}
                            <div className="flex items-center gap-1 sm:gap-2 relative">
                                <button
                                    onClick={() => handleOpenChat(item.id)}
                                    className="px-4 py-2 rounded-xl text-sm font-semibold bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/25 transition-colors"
                                >
                                    Open
                                </button>

                                {/* Options Dropdown Trigger */}
                                <button
                                    onClick={() => setActiveChatId(activeChatId === item.id ? null : item.id)}
                                    className={`p-2 rounded-xl transition-colors focus:outline-none ${
                                        activeChatId === item.id 
                                        ? 'bg-gray-200 dark:bg-white/20 text-gray-900 dark:text-white' 
                                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10'
                                    }`}
                                >
                                    <MoreVertical size={20} />
                                </button>

                                {/* Context Menu Dropdown */}
                                {activeChatId === item.id && (
                                    <div className="absolute top-full right-0 mt-2 w-40 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl z-50 p-1.5 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                        <button
                                            onClick={() => {
                                                setSessionToDelete(item.id);
                                                setActiveChatId(null);
                                            }}
                                            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                        >
                                            <span className="font-medium text-sm">Delete chat</span>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Loading State */}
                    {isOnline && isInitialLoading && (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <Loader2 size={32} className="animate-spin text-violet-600 dark:text-violet-400" />
                            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Loading sessions...</p>
                        </div>
                    )}

                    {/* Offline State */}
                    {!isOnline && (
                        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center px-4">
                            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                                <WifiOff size={24} className="text-gray-400" />
                            </div>
                            <h3 className="text-gray-900 dark:text-white font-semibold">You are offline</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm">Please check your internet connection to view or manage your chat sessions.</p>
                        </div>
                    )}

                    {/* Empty State */}
                    {isOnline && !isInitialLoading && sessions.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center px-4">
                            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                                <MessageSquare size={24} className="text-gray-400" />
                            </div>
                            <h3 className="text-gray-900 dark:text-white font-semibold">No active chats</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm">You don't have any saved chat sessions yet. Start a new conversation!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* --- CONFIRMATION MODAL --- */}
            {sessionToDelete && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div 
                        className="bg-white dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-4">
                                <AlertCircle className="text-red-600 dark:text-red-500" size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">Delete Chat?</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                Are you sure you want to permanently delete this session? You won't be able to recover this conversation later.
                            </p>
                        </div>

                        {/* Modal Actions */}
                        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5">
                            <button
                                disabled={isDeleting}
                                onClick={() => setSessionToDelete(null)}
                                className="px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={isDeleting}
                                onClick={confirmDelete}
                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-xl transition-all disabled:opacity-50 min-w-[100px]"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        Delete
                                    </>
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