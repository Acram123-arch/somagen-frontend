import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { MessageSquare, Menu, CircleDot, X, Plus, ChevronDown, ChevronRight, MessageCircle, Mail, Megaphone, ExternalLink, Sparkles, Rocket, Lock, BookOpen } from 'lucide-react';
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

// --- Shared sidebar styles (quiet, warm, minimal rows) ---
const rowBase = "flex items-center justify-start text-left w-full gap-3 lg:gap-2.5 h-9 lg:h-8 px-3 rounded-lg text-[14px] leading-none tracking-[-0.005em] transition-colors duration-150 group";
const rowActive = "bg-black/[0.06] dark:bg-white/10 text-gray-900 dark:text-white font-medium";
const rowIdle = "text-gray-800 dark:text-gray-200 hover:bg-black/[0.04] dark:hover:bg-white/5";
// App font: Plus Jakarta Sans (modern geometric sans), with system fallbacks
const APP_FONT = '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// Wordmark font
//const GEORGIA = 'Georgia, "Times New Roman", serif';
const iconClass = "lg:w-4 lg:h-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200";

// Muted, collapsible section (like "Recents" in Claude)
const NavSection = ({
    title,
    defaultOpen = true,
    children,
}: {
    title: string;
    defaultOpen?: boolean;
    children: React.ReactNode;
}) => {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div>
            <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                className="flex items-center justify-between w-full h-8 px-3 rounded-lg text-left text-[13px] lg:text-[12px] font-medium leading-none text-gray-600 dark:text-gray-400 hover:bg-black/[0.04] dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
            >
                <span className="text-left">{title}</span>
                <ChevronDown size={15} className={`lg:w-[13px] lg:h-[13px] text-gray-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
            </button>

            <div className={`grid transition-all duration-200 ease-out ${open ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible'}`}>
                <div className="overflow-hidden">
                    <div className="pt-0.5 pb-1 space-y-0.5">{children}</div>
                </div>
            </div>
        </div>
    );
};

const DrawerLayout = (
    //{ children }: { children: React.ReactNode }
    ) => {
    const { setSubject } = useChatStore();
    const setSessionId = useChatStore((state) => state.setSessionId);
    // Used to show the open chat's title in the mobile header
    const sessions = useChatStore((state) => state.sessions);
    const sessionId = useChatStore((state) => state.sessionId);
    const messages = useChatStore((state) => state.messages);

    const { user, userInfo, fetchUser, isSideBarOpen, setIsSideBarOpen } = useAuthStore();

    const navigate = useNavigate();
    const location = useLocation();
    const isLibrary = location.pathname.startsWith('/library');

    // One source of truth so the "Pro plan" label and the paid features never disagree
    const isPaid = ["ACTIVE", "COMPLETED"].includes(String(userInfo?.subscription_status ?? "").trim().toUpperCase());
    const isPro = isPaid;
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();

    // Load the app font once (Google Fonts) and make nested `font-sans` elements
    // (e.g. the Profile dropdown) inherit it instead of the system stack.
    useEffect(() => {
        if (document.getElementById('app-font-link')) return;

        const link = document.createElement('link');
        link.id = 'app-font-link';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
        document.head.appendChild(link);

        const style = document.createElement('style');
        style.id = 'app-font-style';
        style.textContent = '.drawer-shell .font-sans { font-family: inherit; }';
        document.head.appendChild(style);
    }, []);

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

    const isHome = location.pathname === '/';
    const isChats = location.pathname === '/chats';
    const isUserPage = location.pathname === '/user';

    // Title of the open chat: saved session title, else the first user message
    const activeSessionTitle = sessionId
        ? sessions?.find((s: any) => s.id === sessionId)?.title
        : undefined;
    const firstUserText = messages?.find((m: any) => m.role === 'user')?.text;
    const chatTitle =
        isHome && messages?.length > 0
            ? String(activeSessionTitle || firstUserText || '').trim()
            : '';

    // Mobile header label: current screen name, or the open chat's title, else the brand
    const headerTitle = isLibrary ? 'Library' : isChats ? 'Chats' : chatTitle || 'SomaGen';
    const showingChatTitle = !!chatTitle && !isLibrary && !isChats;

    return (
        <div
            className="drawer-shell fixed left-0 w-full flex text-left bg-white dark:bg-[#09090b] text-gray-900 dark:text-gray-100 overflow-hidden antialiased"
            style={{
                top: 'var(--app-top, 0px)',
                height: 'var(--app-height, 100dvh)',
                fontFamily: APP_FONT,
            }}
        >

            {/* Mobile Sidebar Overlay */}
            <div
                className={`fixed inset-0 bg-black/40 z-40 md:hidden transition-opacity duration-300 ${
                    isSideBarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                onClick={() => setIsSideBarOpen(false)}
                aria-hidden="true"
            />

            {/* Sidebar (Desktop Persistent & Mobile Drawer) */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col w-72 lg:w-60 bg-[#F7F6F2] dark:bg-[#121214] border-r border-black/5 dark:border-white/5 transform transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] md:relative md:translate-x-0 shadow-xl md:shadow-none ${
                    isSideBarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Wordmark */}
                <div className="flex items-center justify-between h-16 lg:h-14 px-4 w-full shrink-0">
                    <div className="flex items-center gap-2">
                        <CircleDot size={26} strokeWidth={3} className="lg:w-5 lg:h-5 text-violet-600 dark:text-violet-400" />
                        <span 
                        //style={{ fontFamily: GEORGIA }} 
                        className="text-[26px] lg:text-[20px] font-bold leading-none tracking-tight text-gray-900 dark:text-white">SomaGen</span>
                    </div>

                    {/* Close button for Mobile */}
                    <button 
                        className="md:hidden p-2 -mr-2 rounded-lg text-gray-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        onClick={() => setIsSideBarOpen(false)}
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-2 pt-1 pb-3 custom-scrollbar">
                    <div className="space-y-0.5">
                        {/* New chat: accent circle with a plus, like Claude */}
                        <button
                            onClick={handleNewChat}
                            className={`${rowBase} ${isHome ? rowActive : rowIdle}`}
                        >
                            <span className="flex items-center justify-center w-[22px] h-[22px] lg:w-[18px] lg:h-[18px] rounded-full bg-violet-600 text-white shrink-0">
                                <Plus size={14} strokeWidth={3} className="lg:w-3 lg:h-3" />
                            </span>
                            <span className='text-[14px] sm:text-[16px] md:text-[18px] lg:text-[14px] leading-none text-gray-500 dark:text-gray-400'>New chat</span>
                        </button>

                        {/* Chats: visible to everyone, locked for free plans (sends them to /subscription) */}
                        {user && (
                            <button
                                onClick={() => navigate(isPaid ? "/chats" : "/subscription")}
                                className={`${rowBase} ${isChats ? rowActive : rowIdle}`}
                            >
                                <MessageSquare size={18} strokeWidth={1.75} className={`shrink-0 ${iconClass}`} />
                                <span className='flex-1 text-left text-[14px] sm:text-[16px] md:text-[18px] lg:text-[14px] leading-none text-gray-500 dark:text-gray-400'>Chats</span>
                                {!isPaid && <Lock size={13} className="lg:w-[11px] lg:h-[11px] text-gray-400 shrink-0" />}
                            </button>
                        )}
                        <button onClick={() => navigate('/library')} className={`${rowBase} ${isLibrary ? rowActive : rowIdle}`}>
                            <BookOpen size={18} strokeWidth={1.75} className={`shrink-0 ${iconClass}`} />
                            <span className='flex-1 text-left text-[14px] sm:text-[16px] md:text-[18px] lg:text-[14px] leading-none text-gray-500 dark:text-gray-400'>Library</span>
                        </button>
                    </div>

                    {/* Support */}
                    <div className="mt-5">
                        <NavSection title="Contact support" defaultOpen={false}>
                            {supportLinks.map(({ label, href, icon: Icon, external }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target={external ? "_blank" : undefined}
                                    rel={external ? "noopener noreferrer" : undefined}
                                    className={`${rowBase} ${rowIdle}`}
                                >
                                    <Icon size={18} strokeWidth={1.75} className={`shrink-0 ${iconClass}`} />
                                    <span className="flex-1 truncate text-left text-[14px] sm:text-[16px] md:text-[18px] lg:text-[14px] leading-none text-gray-500 dark:text-gray-400">{label}</span>
                                    {external && <ExternalLink size={13} className="lg:w-[11px] lg:h-[11px] text-gray-400 shrink-0" />}
                                </a>
                            ))}
                        </NavSection>
                    </div>
                </nav>

                {/* Footer: plan + account (like Claude's user card) */}
                {user && (
                    <div className="shrink-0 border-t border-black/5 dark:border-white/5">
                        {/* Plan row */}
                        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-1">
                            <span className="text-[15px] lg:text-[13px] font-medium leading-none text-gray-700 dark:text-gray-300">
                                {isPro ? 'Pro plan' : 'Free plan'}
                            </span>
                            <button
                                onClick={() => navigate('/subscription')}
                                className="shrink-0 inline-flex items-center gap-1.5 h-7 lg:h-6 px-3 lg:px-2.5 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs lg:text-[11px] font-semibold shadow-sm shadow-violet-600/25 hover:brightness-110 active:scale-95 transition-all duration-200"
                            >
                                {isPro
                                    ? <Sparkles size={12} className="lg:w-2.5 lg:h-2.5" />
                                    : <Rocket size={12} className="lg:w-2.5 lg:h-2.5" />}
                                {isPro ? 'Extend' : 'Upgrade'}
                            </button>
                        </div>

                        {/* Mobile: account card that opens the profile page */}
                        <div className="md:hidden p-2">
                            <button
                                onClick={() => navigate("/user")}
                                className={`flex items-center justify-start gap-3 w-full p-2 rounded-xl text-left transition-colors hover:bg-black/[0.04] dark:hover:bg-white/5 ${isUserPage ? 'bg-black/[0.06] dark:bg-white/10' : ''}`}
                            >
                                <div className="w-9 h-9 rounded-full bg-violet-600 text-white flex items-center justify-center text-xs font-semibold tracking-wide shrink-0">
                                    {initials || '??'}
                                </div>
                                <div className="flex-1 min-w-0 text-left">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {userInfo?.first_name || 'User'} {userInfo?.last_name || ''}
                                    </div>
                                    <div className="text-xs leading-tight text-gray-500 dark:text-gray-400 mt-0.5">View profile</div>
                                </div>
                                <ChevronRight size={16} className="text-gray-400 shrink-0" />
                            </button>
                        </div>

                        {/* Desktop: existing profile dropdown */}
                        <div className="hidden md:block p-3 pt-2">
                            <Profile />
                        </div>
                    </div>
                )}

                {/* Keep clear of the phone's home bar */}
                <div className="md:hidden shrink-0" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 h-full relative bg-white dark:bg-[#09090b]">

                {/* Mobile Header (Hidden on Desktop) */}
                <header className="md:hidden flex items-center justify-between h-14 px-3 shrink-0 z-30 bg-white dark:bg-[#09090b]">
                    <button
                        className="p-2 text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none"
                        onClick={() => setIsSideBarOpen(true)}
                        aria-label="Open menu"
                    >
                        <Menu size={22} />
                    </button>

                    {/* Screen name, or the open chat's title (truncated so it never pushes the + button off) */}
                    <span
                        title={headerTitle}
                        className={`flex-1 min-w-0 mx-1 text-left tracking-tight text-gray-900 dark:text-white truncate ${
                            showingChatTitle ? 'text-base font-semibold' : 'text-2xl font-bold'
                        }`}
                    >
                        {headerTitle}
                    </span>

                    <button
                        onClick={handleNewChat}
                        className="p-2 text-gray-200 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors focus:outline-none bg-violet-600 shrink-0"
                        aria-label="New chat"
                    >
                        <Plus size={16} strokeWidth={3} />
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
