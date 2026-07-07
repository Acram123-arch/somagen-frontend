import { useNavigate } from "react-router-dom"
import { useEffect, useState } from 'react';
import { Trash2, MoreVertical, Loader2, MessageSquare, WifiOff } from "lucide-react";
import api from "../services/api";
import { useChatStore } from "../components/state";

const Chats = () => {
    const fetchAllSessions = useChatStore((state) => state.fetchAllSessions);
    const isInitialLoading = useChatStore((state) => state.isInitialLoading);
    const sessions = useChatStore((state) => state.sessions);
    const setActiveSessionId = useChatStore((state) => state.setActiveSessionId);
    
    const navigate = useNavigate();
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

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

    const handleDelete = async (id: string) => {
        try {
            await api.delete(`/delete_session/${id}`);
            setActiveChatId(null);
            // Optional: trigger a refetch here if your store doesn't automatically sync
            // fetchAllSessions(); 
        } catch (error) {
            console.error("Failed to delete chat", error);
        }
    };

    return (
        <div className="flex-1 w-full bg-white dark:bg-[#09090b] overflow-y-auto h-full px-4 py-6 md:py-10 custom-scrollbar font-sans">
            
            {/* Invisible overlay to catch clicks outside the dropdown */}
            {activeChatId && (
                <div 
                    className="fixed inset-0 z-40" 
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
                            {/* Chat ID / Title */}
                            <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
                                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center shrink-0">
                                    <MessageSquare size={16} className="text-gray-500 dark:text-gray-400" />
                                </div>
                                <span className="text-gray-900 dark:text-gray-100 font-medium text-sm md:text-base truncate block">
                                    {item.id}
                                </span>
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
                                            onClick={() => handleDelete(item.id)}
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
        </div>
    );
};

export default Chats;