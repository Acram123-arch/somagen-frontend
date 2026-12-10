import { 
    CircleDot, 
    ChevronLeft, 
    HelpCircle, 
    Check, 
    GraduationCap, 
    LogOut, 
    Phone, 
    Rocket, 
    ChevronDown,
    Calendar,
    Clock,
    Sparkles
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { paymentStore, useAuthStore, useChatStore } from "../../components/state";
import { useState, useRef, useEffect } from 'react';

// --- SUPPORT CONFIG: keep in sync with DrawerLayout (or move to a shared config file) ---
const SUPPORT_WHATSAPP_NUMBER = "256787361011"; // international format, digits only (no +, spaces or dashes)
const SUPPORT_WHATSAPP_MESSAGE = "Hello SomaGen support, I need help with...";
const SUPPORT_WHATSAPP_URL = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_WHATSAPP_MESSAGE)}`;

// Same serif as the rest of the app's headlines; Georgia bold for the wordmark
//const HEADLINE_FONT = '"Times New Roman", Times, serif';
//const WORDMARK_FONT = 'Georgia, "Times New Roman", serif';

const menuRow = "flex items-center justify-start gap-3 lg:gap-2.5 w-full h-9 lg:h-8 px-3 rounded-lg text-sm text-left text-gray-800 dark:text-gray-200 hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors";

const StudentProfile = () => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { signOut, user, fetchUser, userInfo } = useAuthStore();
    const reset = useChatStore((state) => state.reset);
    const navigate = useNavigate();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => unsubscribe();
    }, [fetchUser]);

    const handleLogOut = async () => {
        try {
            await signOut();
            setIsOpen(false);
            reset();
            navigate("/");
            setTimeout(() => alert("Logged out successfully"), 100);
        } catch (error) {
            console.error("Error logging out:", error);
            alert("Error logging out. Please try again.");
        }
    };

    if (!user) return null;

    // Safely extract initials
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();

    // Subscription Logic
    const isPro = ["ACTIVE", "COMPLETED"].includes(String(userInfo?.subscription_status ?? "").trim().toUpperCase());
    const plan = isPro ? "Pro plan" : "Free plan";

    // Safely parse Firestore Date (handles live Timestamp, ISO string, & Zustand serialized JSON)
    const parseExpiryDate = (paidUntil: any): Date | null => {
        if (!paidUntil) return null;
        if (typeof paidUntil.toDate === 'function') return paidUntil.toDate();
        if (paidUntil.seconds) return new Date(paidUntil.seconds * 1000);

        const parsedDate = new Date(paidUntil);
        if (!isNaN(parsedDate.getTime())) return parsedDate;

        return null;
    };

    const parsedDate = parseExpiryDate(userInfo?.paid_until);

    const getRemainingDays = (expiryDate: Date | null) => {
        if (!expiryDate) return 0;
        const now = new Date();
        const diffTime = expiryDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    };

    const daysLeft = getRemainingDays(parsedDate);

    // Format expiry date for display
    const formattedExpiryDate = parsedDate 
        ? parsedDate.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
        : 'N/A';

    return (
        <div className="relative text-left" ref={dropdownRef}>

            {/* Trigger */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 p-1 pr-2.5 rounded-full transition-colors border select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40
                    ${isOpen 
                        ? 'bg-black/[0.05] dark:bg-white/10 border-black/10 dark:border-white/20' 
                        : 'bg-white dark:bg-transparent border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/5'
                    }`}
                aria-expanded={isOpen}
                aria-haspopup="menu"
            >
                <div className="w-8 h-8 lg:w-7 lg:h-7 rounded-full bg-violet-600 flex items-center justify-center shrink-0 font-semibold text-white text-xs lg:text-[11px] tracking-wide">
                    {initials || '??'}
                </div>

                {/* Name - hidden on compact viewports */}
                <span className="hidden sm:inline text-sm lg:text-[13px] font-medium text-gray-800 dark:text-gray-200 max-w-[120px] truncate">
                    {userInfo?.first_name || 'Account'}
                </span>

                <ChevronDown size={14} className={`lg:w-3 lg:h-3 text-gray-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Popover (pops down, aligned right) */}
            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 sm:w-72 lg:w-60 bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 z-[100] p-1.5 animate-in fade-in slide-in-from-top-1 duration-150">

                    {/* Account summary */}
                    <div className="px-3 pt-2 pb-2.5">
                        <div className="text-[13px] sm:text-sm lg:text-[13px] font-medium text-gray-900 dark:text-white truncate">
                            {userInfo?.first_name} {userInfo?.last_name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] sm:text-xs lg:text-[11px] text-gray-500 dark:text-gray-400">{plan}</span>
                            {isPro && (
                                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                                    daysLeft <= 7 
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                                }`}>
                                    <Clock size={10} />
                                    {daysLeft}d left
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="h-px bg-black/5 dark:bg-white/10 mx-1" />

                    {/* Details (read-only) */}
                    <div className="py-1.5 space-y-0.5">
                        <div className="flex items-center justify-start gap-3 px-3 py-1.5">
                            <Phone size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                            <div className="min-w-0">
                                <div className="text-xs sm:text-[18px] lg:text-[11px] leading-none text-gray-500 dark:text-gray-400">Phone</div>
                                <div className="text-[13px] sm:text-[15px] lg:text-[13px] text-gray-800 dark:text-gray-200 truncate mt-1">{userInfo?.phone_number || 'N/A'}</div>
                            </div>
                        </div>

                        <div className="flex items-center justify-start gap-3 px-3 py-1.5">
                            <GraduationCap size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                            <div className="min-w-0">
                                <div className="text-xs sm:text-[18px] lg:text-[11px] leading-none text-gray-500 dark:text-gray-400">Education</div>
                                <div className="text-[13px] sm:text-[15px] lg:text-[13px] text-gray-800 dark:text-gray-200 truncate mt-1">{userInfo?.level_of_education || 'N/A'}</div>
                            </div>
                        </div>

                        {isPro && (
                            <div className="flex items-center justify-start gap-3 px-3 py-1.5">
                                <Calendar size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                                <div className="min-w-0">
                                    <div className="text-xs sm:text-[18px] lg:text-[11px] leading-none text-gray-500 dark:text-gray-400">Active until</div>
                                    <div className="text-[13px] sm:text-[15px] lg:text-[13px] text-gray-800 dark:text-gray-200 truncate mt-1">{formattedExpiryDate}</div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-px bg-black/5 dark:bg-white/10 mx-1" />

                    {/* Actions */}
                    <div className="pt-1.5 space-y-0.5">
                        <button
                            onClick={() => { setIsOpen(false); navigate('/subscription'); }}
                            className={menuRow}
                        >
                            {isPro
                                ? <Sparkles size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                                : <Rocket size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />}
                            <span className="text-[13px] sm:text-[18px] lg:text-[13px]">{isPro ? 'Extend subscription' : 'Upgrade to Pro'}</span>
                        </button>

                        <button onClick={handleLogOut} className={menuRow}>
                            <LogOut size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                            <span className="text-[13px] sm:text-sm lg:text-[13px]">Log out</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const data = [
    {
        id: 0,
        frequency: 'WEEKLY',
        frequencyDetail: '7 days',
        amount: 'UGX 2800',
        duration:'7 days',
        queries: 20
    },
    {
        id: 1,
        frequency: 'MONTHLY',
        frequencyDetail: '1 month',
        amount: 'UGX 8400',
        duration:'30 days',
        queries: 80
    },
    {
        id: 2,
        frequency:'TERMLY',
        frequencyDetail: '3 months',
        amount: 'UGX 24000',
        duration:'90 days',
        queries: 200
    }
];

// Features per plan: the AI query allowance differs, the rest is shared
const getFeatures = (queries: number) => [
    `${queries} AI queries`,
    "Unlimited access to E-Library",
    "Unlimited downloads",
    "Tools for all subjects",
    "Saved chat history"
];

const PaymentScreen = () => {
    const navigate = useNavigate();
    const setAmount = paymentStore((state) => state.setAmount);
    const setFrequencyDetail = paymentStore((state)=>state.setFrequencyDetail);
    const setDuration = paymentStore((state)=>state.setDuration);
    const setFrequency = paymentStore((state)=>state.setFrequency);
    const { userInfo } = useAuthStore();

    // Header label by role: STUDENT -> "Student Account", TEACHER -> "Teacher Account".
    // Any other/unknown role shows nothing (no wrong label).
    // NOTE: assumes the role lives on userInfo.role; rename if your field is different.
    const role = String(userInfo?.role ?? '').toUpperCase();
    const accountLabel =
        role === 'STUDENT' ? 'Student Account' :
        role === 'TEACHER' ? 'Teacher Account' :
        null;

    return ( 
        <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-[#FAF9F5] dark:bg-[#09090b] text-gray-900 dark:text-gray-100 pb-20 text-left">

            {/* Header (flat, thin border) */}
            <header className="sticky top-0 bg-[#FAF9F5]/95 dark:bg-[#09090b]/95 px-4 md:px-8 z-50 h-14 lg:h-12 border-b border-black/5 dark:border-white/10 flex items-center justify-between">

                {/* Left: back + brand */}
                <div className="flex items-center gap-2 md:gap-4 h-full">
                    <button 
                        onClick={() => { navigate('/') }}
                        className="flex items-center gap-1 pl-2 pr-3 h-9 lg:h-8 rounded-lg transition-colors text-sm lg:text-[13px] font-medium focus:outline-none hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300"
                    >
                        <ChevronLeft className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                        <span className="hidden sm:inline">Back</span>
                    </button>

                    <div
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                    >
                        <CircleDot strokeWidth={2.5} size={22} className="lg:w-[18px] lg:h-[18px] text-violet-600 dark:text-violet-400" />
                        <span
                            //style={{ fontFamily: WORDMARK_FONT }}
                            className="font-bold text-xl lg:text-lg text-gray-900 dark:text-white hidden md:block tracking-tight"
                        >
                            SomaGen
                        </span>
                    </div>
                </div>

                {/* Right: help + account */}
                <div className="flex items-center gap-3 md:gap-5">
                    <a
                        href={SUPPORT_WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Get help on WhatsApp"
                        className="flex items-center gap-1.5 h-9 lg:h-8 px-2.5 rounded-lg text-sm lg:text-[13px] font-medium text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                        <HelpCircle size={18} strokeWidth={1.75} className="lg:w-4 lg:h-4" />
                        <span className="hidden sm:inline">Help</span>
                    </a>

                    <div className="flex items-center gap-3">
                        {accountLabel && (
                            <span className="hidden md:block text-sm lg:text-[13px] font-medium text-gray-700 dark:text-gray-300">{accountLabel}</span>
                        )}

                        <StudentProfile/>
                    </div>
                </div>
            </header>

            <main className="flex flex-col w-full items-center relative z-10">
                {/* Title */}
                <div className="text-center px-4 pt-14 md:pt-20 lg:pt-12 pb-10 md:pb-14 lg:pb-10 animate-in fade-in duration-500">
                    <h1
                        //style={{ fontFamily: HEADLINE_FONT }}
                        className="!text-3xl !md:text-3xl !lg:text-3xl font-normal text-gray-900 dark:text-white mb-3 tracking-tight"
                    >
                        Choose your plan
                    </h1>
                    <p className="text-base md:text-lg lg:text-[15px] text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                        Join thousands of students discovering a better way to study and learn with SomaGen.
                    </p>
                </div>

                {/* Plans */}
                <div className="w-full max-w-5xl lg:max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-5 items-stretch">
                        {data.map((item, index) => {
                            const isPopular = index === 1; // Highlight the middle tier
                            const priceNumber = Number(item.amount.replace('UGX ', ''));

                            return (
                                <div
                                    key={item.id}
                                    className={`relative flex flex-col bg-white dark:bg-[#18181b] rounded-2xl transition-colors duration-200
                                    ${isPopular 
                                        ? 'border-2 border-violet-600 dark:border-violet-500' 
                                        : 'border border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20'
                                    }`}
                                >
                                    {/* Popular badge */}
                                    {isPopular && (
                                        <span className="absolute -top-3 left-6 bg-violet-600 text-white text-[11px] font-semibold py-1 px-3 rounded-full inline-flex items-center gap-1">
                                            <Sparkles size={12} className="lg:w-2.5 lg:h-2.5" />
                                            Most popular
                                        </span>
                                    )}

                                    <div className="p-6 md:p-7 lg:p-5">
                                        {/* Duration */}
                                        <h2 className="text-lg lg:text-base font-semibold text-gray-900 dark:text-white capitalize">
                                            {item.frequencyDetail}
                                        </h2>
                                        <p className="text-sm lg:text-xs text-gray-500 dark:text-gray-400 mt-0.5">One-time payment</p>

                                        {/* Price */}
                                        <div className="mt-5 mb-6 lg:mt-4 lg:mb-4 flex items-baseline gap-1.5">
                                            <span
                                                //style={{ fontFamily: HEADLINE_FONT }}
                                                className="text-5xl lg:text-4xl font-normal text-gray-900 dark:text-white tracking-tight"
                                            >
                                                {priceNumber.toLocaleString()}
                                            </span>
                                            <span className="text-sm lg:text-xs font-medium text-gray-500 dark:text-gray-400">UGX</span>
                                        </div>

                                        {/* Subscribe button */}
                                        <button
                                            onClick={
                                                () => {
                                                    navigate("/subscription/payment");
                                                    setDuration(Number(item.duration.replace(' days', ''))); 
                                                    setFrequencyDetail(item.frequencyDetail);
                                                    setFrequency(item.frequency); 
                                                    setAmount(priceNumber); 
                                                }}
                                            className={`w-full h-11 lg:h-9 rounded-xl flex items-center justify-center text-sm lg:text-[13px] font-medium transition-all duration-200 active:scale-[0.98]
                                                ${isPopular 
                                                    ? 'bg-violet-600 hover:bg-violet-700 text-white' 
                                                    : 'bg-white dark:bg-transparent border border-black/15 dark:border-white/15 text-gray-900 dark:text-white hover:bg-black/[0.03] dark:hover:bg-white/10'
                                                }
                                            `} 
                                        >
                                            Get started
                                        </button>
                                    </div>

                                    {/* Features */}
                                    <div className="px-6 md:px-7 lg:px-5 pb-6 md:pb-7 lg:pb-5 pt-5 lg:pt-4 border-t border-black/5 dark:border-white/10 mt-auto">
                                        <ul className="space-y-3 lg:space-y-2">
                                            {getFeatures(item.queries).map((feature, idx) => (
                                                <li key={idx} className="flex items-start gap-3 lg:gap-2.5">
                                                    <Check size={16} strokeWidth={2.5} className="lg:w-3.5 lg:h-3.5 shrink-0 mt-0.5 text-violet-600 dark:text-violet-400" />
                                                    <span className="text-sm lg:text-[13px] text-gray-700 dark:text-gray-300">
                                                        {feature}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PaymentScreen;
