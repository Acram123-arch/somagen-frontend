import { 
    CircleDot, 
    ChevronLeft, 
    HelpCircle, 
    Check, 
    Sparkles, 
    GraduationCap, 
    LogOut, 
    Phone, 
    Rocket, 
    ChevronDown,
    Calendar,
    Clock,
    ShieldCheck
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { paymentStore, useAuthStore, useChatStore } from "../../components/state";
import { useState, useRef, useEffect } from 'react';

// --- SUPPORT CONFIG: keep in sync with DrawerLayout (or move to a shared config file) ---
const SUPPORT_WHATSAPP_NUMBER = "256787361011"; // international format, digits only (no +, spaces or dashes)
const SUPPORT_WHATSAPP_MESSAGE = "Hello SomaGen support, I need help with...";
const SUPPORT_WHATSAPP_URL = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_WHATSAPP_MESSAGE)}`;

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
    const isPro = userInfo?.subscription_status?.toUpperCase() === "ACTIVE";
    const plan = isPro ? "Pro Plan" : "Free Plan";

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
        <div className="relative font-sans" ref={dropdownRef}>

            {/* Trigger Button (Sleek Header Pill) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-full transition-all border select-none focus:outline-none
                    ${isOpen 
                        ? 'bg-gray-100 dark:bg-white/10 border-gray-300 dark:border-white/20 shadow-sm' 
                        : 'bg-white dark:bg-transparent border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 hover:border-gray-300 dark:hover:border-white/20'
                    }`}
                aria-expanded={isOpen}
            >
                {/* User Avatar Circle */}
                <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shrink-0 shadow-inner font-semibold text-white text-xs tracking-wider">
                        {initials || '??'}
                    </div>
                    {isPro && (
                        <div className="absolute -top-0.5 -right-0.5 bg-emerald-500 text-white rounded-full p-0.5 border border-white dark:border-[#09090b]">
                            <ShieldCheck size={10} strokeWidth={3} />
                        </div>
                    )}
                </div>

                {/* Name - Hidden on compact viewports */}
                <span className="hidden sm:inline text-sm font-bold text-gray-700 dark:text-gray-200 tracking-tight max-w-[120px] truncate">
                    {userInfo?.first_name || 'Account'}
                </span>

                <ChevronDown size={14} className={`text-gray-400 dark:text-gray-500 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu (Pops DOWN & Aligns Right) */}
            {isOpen && (
                <div
                    className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl shadow-black/10 z-[100] p-2 animate-in fade-in slide-in-from-top-2 duration-200"
                >
                    {/* Identification Header Row */}
                    <div className="flex items-center gap-3 p-2.5 mb-1 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl">
                        <div className="relative">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shrink-0 font-bold text-white text-xs tracking-wide">
                                {initials}
                            </div>
                            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#121214] ${isPro ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="font-bold text-gray-900 dark:text-white text-sm truncate leading-tight">
                                {userInfo?.first_name} {userInfo?.last_name}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                                    {plan}
                                </span>
                                {isPro && (
                                    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold border ${
                                        daysLeft <= 7 
                                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                                    }`}>
                                        <Clock size={9} />
                                        {daysLeft}d left
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Metadata Read-only Section */}
                    <div className="px-1 py-1 space-y-0.5">
                        <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                            <Phone size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                            <div className="flex-1 min-w-0">
                                <div className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase">Contact</div>
                                <div className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{userInfo?.phone_number || 'N/A'}</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                            <GraduationCap size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                            <div className="flex-1 min-w-0">
                                <div className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase">Education</div>
                                <div className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{userInfo?.level_of_education || 'N/A'}</div>
                            </div>
                        </div>

                        {/* Active Expiry Date */}
                        {isPro && (
                            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <Calendar size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase">Active Until</div>
                                        <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 truncate">{formattedExpiryDate}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-px w-full bg-gray-100 dark:bg-white/10 my-1.5"></div>

                    {/* System Operations Actions */}
                    <div className="px-1 pb-1 space-y-0.5">
                        <button 
                            onClick={() => { setIsOpen(false); navigate('/subscription'); }}
                            className={`flex items-center justify-between w-full px-2.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                isPro 
                                ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/20' 
                                : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/20 hover:opacity-95'
                            }`}
                        >
                            <div className="flex items-center gap-2.5">
                                {isPro ? <Sparkles size={16} className="text-violet-500" /> : <Rocket size={16} />}
                                <span>{isPro ? 'Extend Subscription' : 'Upgrade to Pro'}</span>
                            </div>
                        </button>

                        <button 
                            onClick={handleLogOut}
                            className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                            <LogOut size={16} strokeWidth={2.5} />
                            Log out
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
        amount: 'UGX 3000',
        duration:'7 days'
    },
    {
        id: 1,
        frequency: 'MONTHLY',
        frequencyDetail: '1 month',
        amount: 'UGX 10000',
        duration:'30 days'
    },
    {
        id: 2,
        frequency:'TERMLY',
        frequencyDetail: '3 months',
        amount: 'UGX 25000',
        duration:'90 days'
    }
];

// Standard features included in all plans to make the cards look complete
const includedFeatures = [
    "Unlimited AI queries",
    "Priority processing",
    "Advanced study tools",
    "Cancel anytime"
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
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] font-sans relative pb-20">

            {/* Background Ambient Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-violet-600/20 dark:bg-violet-500/10 blur-[100px] rounded-full pointer-events-none"></div>

            {/* Glassmorphic Header */}
            <header className="sticky top-0 bg-white/70 dark:bg-[#09090b]/70 backdrop-blur-xl px-4 md:px-8 z-50 h-16 border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between">

                {/* Left Section: Back Button & Brand */}
                <div className="flex items-center gap-3 md:gap-6 h-full">
                    <button 
                        onClick={() => { navigate('/') }}
                        className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl transition-colors text-sm font-semibold focus:outline-none hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="hidden sm:inline">Back</span>
                    </button>

                    <div className="h-5 w-px bg-gray-300 dark:bg-gray-800 hidden sm:block"></div>

                    <div 
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
                    >
                        <div className="bg-gradient-to-tr from-violet-600 to-blue-500 p-1 rounded-lg">
                            <CircleDot strokeWidth={3} size={18} className="text-white" />
                        </div>
                        <span className="font-bold text-lg text-gray-900 dark:text-white hidden md:block tracking-tight">SomaGen</span>
                    </div>
                </div>

                {/* Right Section: Help & User Profile */}
                <div className="flex items-center gap-4 md:gap-6">
                    <a
                        href={SUPPORT_WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Get help on WhatsApp"
                        className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                    >
                        <HelpCircle size={18} />
                        <span className="hidden sm:inline">Help</span>
                    </a>

                    <div className="flex items-center gap-3 pl-2 sm:pl-4 sm:border-l border-gray-200 dark:border-gray-800">
                        {accountLabel && (
                            <div className="flex-col items-end hidden md:flex">
                                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{accountLabel}</span>
                            </div>
                        )}

                        <StudentProfile/>
                    </div>
                </div>
            </header>

            <main className="flex flex-col w-full items-center relative z-10">
                {/* Header Text Container */}
                <div className="text-center px-4 pt-16 md:pt-24 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
                        Choose your plan
                    </h1>
                    <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium">
                        Join thousands of students discovering a better way to study and learn with SomaGen.
                    </p>
                </div>

                {/* Responsive Grid Container */}
                <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-center">
                        {data.map((item, index) => {
                            const isPopular = index === 1; // Highlight the middle tier

                            return (
                                <div
                                    key={item.id}
                                    className={`relative flex flex-col bg-white dark:bg-[#121214] rounded-3xl transition-all duration-300 hover:-translate-y-2 
                                    ${isPopular 
                                        ? 'border-2 border-violet-500 shadow-xl shadow-violet-500/10 md:scale-105 z-10' 
                                        : 'border border-gray-200 dark:border-white/5 shadow-lg shadow-black/5 hover:shadow-xl dark:shadow-none'
                                    }`}
                                >
                                    {/* Popular Badge */}
                                    {isPopular && (
                                        <div className="absolute -top-4 left-0 right-0 flex justify-center">
                                            <span className="bg-gradient-to-r from-violet-600 to-blue-500 text-white text-xs font-bold uppercase tracking-wider py-1.5 px-4 rounded-full flex items-center gap-1 shadow-lg">
                                                <Sparkles size={14} />
                                                Most Popular
                                            </span>
                                        </div>
                                    )}

                                    <div className="p-8">
                                        {/* Frequency */}
                                        <div className="text-left mb-6">
                                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                                                {item.frequencyDetail}
                                            </h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">One-time payment</p>
                                        </div>

                                        {/* Amount */}
                                        <div className="mb-6">
                                            <span className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                                                {item.amount.replace('UGX ', '')}
                                            </span>
                                            <span className="text-gray-500 dark:text-gray-400 font-semibold ml-1">UGX</span>
                                        </div>

                                        {/* Subscribe Button */}
                                        <button
                                            onClick={
                                                () => {
                                                    navigate("/subscription/payment");
                                                    setDuration(Number(item.duration.replace(' days', ''))); 
                                                    setFrequencyDetail(item.frequencyDetail);
                                                    setFrequency(item.frequency); 
                                                    setAmount(Number(item.amount.replace('UGX ', ''))); 
                                                }}
                                            className={`w-full py-3.5 rounded-2xl flex items-center justify-center text-sm font-bold transition-all duration-200 active:scale-[0.98]
                                                ${isPopular 
                                                    ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/25' 
                                                    : 'bg-violet-50 dark:bg-white/5 hover:bg-violet-100 dark:hover:bg-white/10 text-violet-700 dark:text-white'
                                                }
                                            `} 
                                        >
                                            Get Started
                                        </button>
                                    </div>

                                    {/* Features List */}
                                    <div className="p-8 pt-0 border-t border-gray-100 dark:border-white/5 mt-auto">
                                        <ul className="mt-6 space-y-4">
                                            {includedFeatures.map((feature, idx) => (
                                                <li key={idx} className="flex items-start gap-3">
                                                    <div className="shrink-0 mt-0.5 rounded-full bg-violet-100 dark:bg-violet-500/20 p-1">
                                                        <Check size={12} className="text-violet-600 dark:text-violet-400" strokeWidth={3} />
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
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
