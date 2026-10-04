import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { PenSquare, MessageSquare, Menu, UserCircle, CircleDot, X, LifeBuoy, ChevronDown, MessageCircle, Mail, Megaphone } from 'lucide-react';
import { useAuthStore, useChatStore } from '../components/state';
import Profile from '../components/profile';

// --- SUPPORT CONTACT CONFIG: replace with your real details ---
const SUPPORT_WHATSAPP_NUMBER = "256787361011"; // international format, digits only (no +, spaces or dashes)
const SUPPORT_WHATSAPP_MESSAGE = "Hello SomaGen support, I need help with...";
const SUPPORT_EMAIL = "acramkagimu@gmail.com";
const SUPPORT_EMAIL_SUBJECT = "SomaGen Support";
const SUPPORT_WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029VbCwVyT1CYoYIi8usW1R";

const supportLinks = [
    {
        label: "Chat on WhatsApp",
        href: `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_WHATSAPP_MESSAGE)}`,
        icon: MessageCircle,
        external: true,
    },
    {
        label: "Send an email",
        href: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(SUPPORT_EMAIL_SUBJECT)}`,
        icon: Mail,
        external: false,
    },
    {
        label: "Follow us on WhatsApp",
        href: SUPPORT_WHATSAPP_CHANNEL,
        icon: Megaphone,
        external: true,
    },
];

const DrawerLayout = (
    //{ children }: { children: React.ReactNode }
    ) => {
    const { setSubject } = useChatStore();
    const setSessionId = useChatStore((state) => state.setSessionId);

    const { user, userInfo, fetchUser, isSideBarOpen, setIsSideBarOpen } = useAuthStore();

    const navigate = useNavigate();
    const location = useLocation();
    const [supportOpen, setSupportOpen] = useState(false);

    // Fetch user on mount
    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => { unsubscribe() };
    }, [fetchUser]);

    // MOBILE FIX: keep the app exactly the size/position of the *visible* area.
    // When the on-screen keyboard opens/closes, mobile browsers shrink or pan the visual
    // viewport and may scroll the page itself. 100dvh doesn't follow that reliably, which
    // leaves a blank gap under the whole screen after the keyboard closes.
    useEffect(() => {
        const root = document.documentElement;
        const vv = window.visualViewport;

        const update = () => {
            const height = vv ? vv.height : window.innerHeight;
            const top = vv ? vv.offsetTop : 0;
            root.style.setProperty('--app-height', `${height}px`);
            root.style.setProperty('--app-top', `${top}px`);
            // The page itself must never be scrolled; the inner containers do the scrolling.
            if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
        };

        // Lock page scroll so the browser can't pan the document when the keyboard opens
        const prevHtmlOverflow = root.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;
        const prevOverscroll = root.style.overscrollBehavior;
        root.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        root.style.overscrollBehavior = 'none';

        update();
        vv?.addEventListener('resize', update);
        vv?.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        window.addEventListener('orientationchange', update);
        // After the keyboard closes, re-sync on blur (iOS fires this late)
        const onFocusOut = () => { setTimeout(update, 100); };
        document.addEventListener('focusout', onFocusOut);

        return () => {
            vv?.removeEventListener('resize', update);
            vv?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
            window.removeEventListener('orientationchange', update);
            document.removeEventListener('focusout', onFocusOut);
            root.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
            root.style.overscrollBehavior = prevOverscroll;
            root.style.removeProperty('--app-height');
            root.style.removeProperty('--app-top');
        };
    }, []);

    // Close mobile sidebar on route change
    useEffect(() => {
        setIsSideBarOpen(false);
    }, [location.pathname, setIsSideBarOpen]);

    // Clean up sidebar state on desktop resize to prevent overlay bugs
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setIsSideBarOpen(false);
            }
        }
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [setIsSideBarOpen]);

    const handleNewChat = () => {
        setIsSideBarOpen(false);
        setSessionId("");
        setSubject('');
        navigate("/");
    };

    return (
        <div
            className="fixed left-0 w-full flex bg-white dark:bg-[#09090b] text-gray-900 dark:text-gray-100 font-sans overflow-hidden"
            style={{
                top: 'var(--app-top, 0px)',
                height: 'var(--app-height, 100dvh)',
            }}
        >

            {/* Mobile Sidebar Overlay */}
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${
                    isSideBarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                onClick={() => setIsSideBarOpen(false)}
                aria-hidden="true"
            />

            {/* Sidebar (Desktop Persistent & Mobile Drawer) */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col w-[280px] bg-gray-50 dark:bg-[#121214] border-r border-gray-200 dark:border-white/5 transform transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:relative md:translate-x-0 shadow-2xl md:shadow-none ${
                    isSideBarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Sidebar Header / Logo */}
                <div className="flex items-center justify-between h-16 px-5 w-full">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-tr from-violet-600 to-blue-500 rounded-lg p-1.5 shadow-sm">
                            <CircleDot size={22} strokeWidth={3} className="text-white" />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">SomaGen</span>
                    </div>

                    {/* Close button for Mobile */}
                    <button 
                        className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                        onClick={() => setIsSideBarOpen(false)}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 custom-scrollbar">
                    <button
                        onClick={handleNewChat}
                        className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                            location.pathname === '/' 
                            ? 'bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 font-semibold' 
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/5 font-medium hover:text-gray-900 dark:hover:text-white'
                        }`}
                    >
                        <PenSquare size={18} className={location.pathname === '/' ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'} />
                        <span className="text-sm">New Chat</span>
                    </button>

                    {user && (
                        <button
                            onClick={() => navigate("/chats")}
                            className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                                location.pathname === '/chats' 
                                ? 'bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 font-semibold' 
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/5 font-medium hover:text-gray-900 dark:hover:text-white'
                            }`}
                        >
                            <MessageSquare size={18} className={location.pathname === '/chats' ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'} />
                            <span className="text-sm">Chats History</span>
                        </button>
                    )}

                    {/* Mobile Only - User Profile Link */}
                    {user && (
                        <div className="block md:hidden pt-2 mt-2 border-t border-gray-200 dark:border-white/5">
                            <button
                                onClick={() => navigate("/user")}
                                className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                                    location.pathname === '/user' 
                                    ? 'bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 font-semibold' 
                                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/5 font-medium hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                <UserCircle size={18} className={location.pathname === '/user' ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'} />
                                <span className="text-sm">{userInfo?.first_name || 'User'} {userInfo?.last_name || 'Profile'}</span>
                            </button>
                        </div>
                    )}
                </nav>

                {/* Contact Support */}
                <div className="font-sans px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-3 border-t border-gray-200 dark:border-white/5">
                    <button
                        onClick={() => setSupportOpen((o) => !o)}
                        aria-expanded={supportOpen}
                        className="flex items-center w-full gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/5 font-medium hover:text-gray-900 dark:hover:text-white"
                    >
                        <LifeBuoy size={18} className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" />
                        <span className="text-sm flex-1 text-left">Contact Support</span>
                        <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${supportOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <div className={`grid transition-all duration-300 ease-out ${supportOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                        <div className="overflow-hidden">
                            <div className="pt-1 space-y-1">
                                {supportLinks.map(({ label, href, icon: Icon, external }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target={external ? "_blank" : undefined}
                                        rel={external ? "noopener noreferrer" : undefined}
                                        tabIndex={supportOpen ? 0 : -1}
                                        className="flex items-center gap-3 pl-6 pr-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-colors"
                                    >
                                        <Icon size={16} className="text-violet-600 dark:text-violet-400 shrink-0" />
                                        <span>{label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Profile Footer */}
                {user && (
                    <div className="hidden md:block p-4 border-t border-gray-200 dark:border-white/5">
                        <Profile />
                    </div>
                )}
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 h-full relative bg-white dark:bg-[#09090b]">

                {/* Mobile Header (Hidden on Desktop) */}
                <header className="md:hidden flex items-center justify-between h-14 px-4 shrink-0 z-30 bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200 dark:border-white/5">
                    <button
                        className="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors focus:outline-none"
                        onClick={() => setIsSideBarOpen(true)}
                    >
                        <Menu size={24} />
                    </button>

                    <span className="font-semibold text-gray-900 dark:text-white">SomaGen</span>

                    <button
                        onClick={handleNewChat}
                        className="p-2 -mr-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors focus:outline-none"
                    >
                        <PenSquare size={22} />
                    </button>
                </header>

                {/* Render Routes/Children */}
                <div className="flex-1 flex flex-col min-h-0 w-full overflow-hidden">
                    {/*children*/}
                    <Outlet/>
                </div>
            </main>

        </div>
    );
};

export default DrawerLayout;
