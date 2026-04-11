import React, {useState, useEffect} from 'react';
import { BrowserRouter,Routes, Route,useNavigate, useLocation } from 'react-router-dom';
import { PenSquare, MessageSquare,Menu, XCircleIcon } from 'lucide-react';



const DrawerLayout = ({ children }: { children: React.ReactNode }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    

    const navigate = useNavigate();
    const location = useLocation();
    // close sidebar on route change (for mobile)
    useEffect(()=>{
        setIsSidebarOpen(false);
    },[location.pathname]);
    const handleNewChat =()=>{
        setIsSidebarOpen(false);
        navigate("/");
    };

    useEffect(()=>{
        const handleResize =()=>{
            if(window.innerWidth>=768){
                setIsSidebarOpen(false);
            }
        }
        window.addEventListener('resize',handleResize);
    },[]);


    return(
        <div className='flex w-full bg-white dark:bg-[#141414]' text-gray-900 dark:text-gray-100 font-sans overflow-hidden>
            {/* Mobile sidebar overlay*/}
            {isSidebarOpen&&(
                <div
                className='fixed h-screen inset-0 bg-black/50 z-40 md:hidden'
                onClick={()=>setIsSidebarOpen(false)}
                aria-hidden='true'
                />
            )}
            {/* Mobile Sidebar (Drawer)*/}
            {isSidebarOpen&&(
            <aside
            className={`fixed flex flex-col inset-y-0 left-0 z-50 w-64 bg-gray-50 dark:bg-[#212121] border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex-shrink-0 ${isSidebarOpen?'translate-x-0':"translate-x-full"}`}
            >
                <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-800">
                    <span className='font-semibold text-lg'> CBC-BOT</span>
                    <button 
                    className="md:hidden p-1"
                    onClick={()=>setIsSidebarOpen(false)}
                    
                    >
                        <XCircleIcon size={24}/>
                    </button>
                </div>
                <nav className="p-4 space-y-2">
                    {/*New Chat Link*/}
                    <button
                    onClick={handleNewChat}
                    className={`flex items-center w-full gap-3 px-3 py-2 rounded-lg transition-colors ${location.pathname==='/'?'bg-gray-200 dark:bg-[#414141]':'hover:bg-gray-100 dark:hover:bg-[#313131]'}`}
                    >
                        <PenSquare size={18}/>
                        <span className="font-medium">New Chat</span>
                    </button>
                    {/*Chats History link*/}
                    <button
                    onClick={()=>navigate("/Chats")}
                    className={`flex items-center w-full gap-3 px-3 py-2 rounded-lg translation-colors ${location.pathname==='/chats'?'bg-gray-200 dark:bg-[#414141]':'hover:bg-gray-100 dark:hover:bg-[#313131]'}`}
                    >
                        <MessageSquare size={18}/>
                        <span className='font-medium'>Chats</span>
                    </button>
                </nav>
            </aside>
            )}
            {/* Main Content Area */}
            <main className='flex-1 flex-col min-w-0 w-full h-screen'>
                {/*Header*/}
                <header
                className='fixed top-0 left-0 right-0 w-full pt-6 pb-4 px-4 h-16 flex items-center justify-between px-4 lg:px-8 bg-transparent z-50'
                >
                    <div className='flex items-center gap-3'>
                        {!isSidebarOpen&&(
                        <button
                        className='md:hidden p-2 -ml-2 text-gray-600 dark:text-gray-300'
                        onClick={()=> setIsSidebarOpen(true)}
                        >
                            <Menu size={24}/>
                        </button>
                        )}
                    </div>
                    {/*Header Right Icon*/}
                    <button
                    onClick={handleNewChat}
                    className='p-2 tex-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition'
                    >
                        <PenSquare size={20}/>
                    </button>
                </header>
                {/*Screen content (outlet equivalent)*/}
                <div className='flex-1 overflow-hidden h-full min-h-0'>
                    {children}
                </div>
            </main>
        </div>
    )
    }



export default DrawerLayout