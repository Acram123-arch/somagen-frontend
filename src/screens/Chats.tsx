import { useNavigate } from "react-router-dom"
import {useEffect, useState} from 'react';
import {Trash2, MoreVertical} from "lucide-react";
import api from "../services/api";
import { useChatStore } from "../components/state";
import { Loader2 } from "lucide-react";

const Chats = ()=>{
    const fetchAllSessions = useChatStore((state)=>state.fetchAllSessions);
    const isInitialLoading = useChatStore((state)=>state.isInitialLoading);
    const navigate = useNavigate();
    const sessions = useChatStore((state)=>state.sessions);
    const setActiveSessionId =  useChatStore((state)=>state.setActiveSessionId);
    const [activeChatId, setACtiveChatId] = useState<string|null>(null);
    const [isOnline,setIsOnline] = useState(navigator.onLine);

    useEffect(()=>{
        const handleStatusChange = ()=>setIsOnline(navigator.onLine);

        window.addEventListener('online',handleStatusChange);
        window.addEventListener('offline',handleStatusChange);
        return ()=>{
            window.removeEventListener('online',handleStatusChange);
            window.removeEventListener('offline',handleStatusChange);
        }
    },[]);

    useEffect(() => { 
        const unsubscribe = fetchAllSessions();

        return unsubscribe;
    }, [fetchAllSessions]);


    
    const handleOpenChat  = (id:string)=>{
        setActiveSessionId(id);
        navigate("/");
    };


    const handleDelete= async (id:string)=>{
        console.log(id);
        await api.delete(`/delete_session/${id}`);
        setACtiveChatId(null);
    };

    return(
        <div
        className="flex-1 w-full bg-white dark:bg-[#141414]  overflow-y-auto h-full pt-4 md:pt-8 px-4  pb-20"
        >
            {/*invisible overlay to catch clicks outside the dropdown and close it*/}
            {activeChatId &&(
                <div
                className="fixed inset-0 z-40 "
                onClick={()=>setACtiveChatId(null)}
                />
            )}
            <div className="max-2-4x1 mx-auto flex flex-col gap-3"
            >
                {
                    sessions.map((item)=>(
                        <div
                        key={item.id}
                        className="w-full flex flex-row justify-between items-center px-4 py-4 rounded-x1 border border-[#ede9e9] dark:border-[#414141] bg-[#e8e8e8] dark:bg-[#414141] transition-colors"
                        >
                            {/* Chat iD/ title */}
                            <div className="flex-1 min-w-0 pr-4"
                            >
                                <span className="text-gray-900 dark:text-gray-100 front-medium truncate block"
                                >
                                    {item.id}
                                </span>
                            </div>
                            {/*Action Button Area*/}
                            <div
                            className="flex items-center gap-2 relative"
                            >
                                <button
                                onClick={()=>handleOpenChat(item.id)}
                                className="px-4 py-2 border border-white dark:border-[#c1baba] rounded-lg text-sm font-semibold text-gray-900 dark:text-gray-100 hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
                                >
                                    open
                                </button>
                                {/*options button replaces long-press*/}
                                <button
                                onClick={()=>setACtiveChatId(activeChatId === item.id?null:item.id)}
                                className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                >
                                    <MoreVertical size={20}/>
                                </button>
                                {/*context menu dropdown*/}
                                {activeChatId === item.id && (
                                    <div
                                    className="absolute border border-black-600 top-full right-0 mt-2 w-36 bg-[#ffffff] dark:bg-[#37393d] rounded-md shadow-x1 z-50 overflow-hidden transform origin-top-right transition-all"
                                    >
                                        <button
                                        onClick={()=> handleDelete(item.id)}
                                        className="w-full flex items-center justify-between px-4 py-3 text-red-600 dark:text-red-500 hover:bg-black/5 dark:hover:bg-black/20 transition-colors"
                                        >
                                            <span className="font-semibold text-sm">Delete</span>
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                }
                {isOnline&&isInitialLoading&&(<Loader2 size={32} className="animate-spin text-[#5b03f3] dark:text-gray-300"/>)}
                {(!isOnline || (!isInitialLoading && sessions.length === 0)) &&(
                    <div className="text-center mt-10 text-gray-500">No active chat sessions found</div>
                )}
            </div>
        </div>

    )



}

export default Chats