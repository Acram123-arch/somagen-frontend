import React, { useEffect} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PenSquare, MessageSquare,Menu, UserCircle } from 'lucide-react';
import {CircleDot} from 'lucide-react';
import { useAuthStore, useChatStore } from '../components/state';
import Profile from '../components/profile';



const DrawerLayout = ({ children }: { children: React.ReactNode }) => {
   // const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const {
        setSubject,
        //messages
    } = useChatStore();
    const setSessionId =  useChatStore((state)=>state.setSessionId);
    const {user} = useAuthStore();

    const setIsSideBarOpen = useAuthStore((s)=>s.setIsSideBarOpen)
    const {isSideBarOpen}= useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const {userInfo,fetchUser} = useAuthStore();

    useEffect(() => {
        const unsubscribe = fetchUser()
        return () => {unsubscribe()};
    }, []);
    // close sidebar on route change (for mobile)
    useEffect(()=>{
        setIsSideBarOpen(false);
    },[location.pathname]);

    const handleNewChat =()=>{
        setIsSideBarOpen(false);
        setSessionId("");
        navigate("/");
    };

    useEffect(()=>{
        const handleResize =()=>{
            if(window.innerWidth>=768){
                setIsSideBarOpen(false);
                
            }
        }
        window.addEventListener('resize',handleResize);
    },[]);

    //const isEmpty = messages.length === 0;    
    return(
        <div className='flex w-full bg-transparent dark:bg-[#141414] text-gray-900 dark:text-gray-100 font-sans h-full'>
            {/* Mobile sidebar overlay*/}
            {isSideBarOpen&&(
                <div
                className='fixed inset-0 h-screen bg-black/50 z-40 md:bg-transparent md:w-full md:items-stretch'
                onClick={()=>setIsSideBarOpen(false)}
                aria-hidden='true'
                />
            )}
            {/* Mobile Sidebar (Drawer)*/}
            {isSideBarOpen&&(
            <aside
            className={`fixed flex flex-col inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 
                dark:border-gray-800 transform transition-transform duration-300 ease-in-out md:relative
                md:translate-x-0 md:flex-shrink-0 ${isSideBarOpen?'translate-x-0 md:rounded':"translate-x-full"}`}
            >
                
                <div className="relative flex items-center justify-start h-16 px-4 border-b border-gray-200 w-full
                dark:border-gray-800 gap-2">
                    <CircleDot size={30} strokeWidth={4} className='text-gray-500 dark:text-white'/>
                    <span className='ml-4 font-sans font-semibold text-2xl text-gray-600 dark:text-white'> Singularity</span>
                    {/*Avatar*/}
                    <div className='hidden md:block flex-shrink-0 ms-auto mt-1'>
                        <Profile/>
                    </div>
                    
                </div>
                <nav className="p-2 space-y-0.5">
                    {/* Profile Link*/}
                    {user&&(<div className='block md:hidden'>
                    <button
                    onClick={()=>{navigate("/user")}}
                    className={`flex items-center w-full gap-3 px-3 py-2 rounded-lg transition-colors dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600`}
                    >
                        <UserCircle size={18} className='text-gray-600 dark:text-gray-200'/>
                        <span className="font-sans font-semibold text-gray-600 dark:text-gray-200">{userInfo?.first_name} {userInfo?.last_name}</span>
                    </button>
                    </div>)}
                    {/*New Chat Link*/}
                    <button
                    onClick={()=>{handleNewChat(),setSubject('')}}
                    className={`flex items-center w-full gap-3 px-3 py-2 rounded-lg transition-colors ${location.pathname==='/'?'bg-gray-200 dark:bg-gray-600':'hover:bg-gray-100 dark:hover:dark:bg-gray-600'}`}
                    >
                        <PenSquare size={18} className='text-gray-600 dark:text-gray-200'/>
                        <span className="font-sans text-sm font-medium text-gray-600 dark:text-gray-200">New Chat</span>
                    </button>
                    {/*Chats History link*/}
                    {user&&(<button
                    onClick={()=>navigate("/chats")}
                    className={`flex items-center w-full gap-3 px-3 py-2 rounded-lg translation-colors ${location.pathname==='/chats'?'bg-gray-200 dark:bg-gray-600':'hover:bg-gray-100 dark:hover:dark:bg-gray-700'}`}
                    >
                        <MessageSquare size={18} className='text-gray-600 dark:text-gray-200'/>
                        <span className='font-sans font-medium text-gray-600 text-sm dark:text-gray-200'>Chats</span>
                    </button>)}
                </nav>
            </aside>
            )}
            {/*large screen sidebar*/}
            
            {/* Main Content Area */}
            <main className='flex flex-1 min-w-0 w-full h-screen md:flex-row md:space-x-1 bg-transparent' >
                {/*Header*/}
                <header
                className={`fixed top-0 left-0 right-0 w-full h-16 flex items-center justify-between px-4 md:bg-white md:dark:bg-black/5 z-50 bg-transparent
                md:static md:flex-col md:items-start md:justify-start md:py-4 md:px-4 md:w-auto md:rounded${isSideBarOpen?'block md:hidden':''} md:h-full`}
                >
                    <div className='flex items-center gap-3'>
                        {!isSideBarOpen&&(
                        <button
                        className='text-gray-900 dark:text-gray-300'
                        onClick={()=> setIsSideBarOpen(true)}
                        >
                            <Menu size={24} className='text-gray-700 dark:text-white'/>
                        </button>
                        )}
                    </div>
                    {/*Header Right Icon*/}
                    <button
                    onClick={handleNewChat}
                    className='text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition md:mt-5 md:hidden'
                    >
                        <PenSquare size={20}  className='text-gray-700 dark:text-white'/>
                    </button>
                </header>
                
                {/*Screen content (outlet equivalent)*/}
                <div className={`flex flex-col flex-1 min-h-0 md:pt-0 w-full ${isSideBarOpen&&'md:ml-1'}`}>
                    {children}
                </div>
            </main>
        </div>
    )
    }



export default DrawerLayout