import { 
    GraduationCap, 
    LogOut, 
    Phone, 
    Rocket, 
    MoreHorizontal, 
    Calendar, 
    ShieldCheck, 
    Clock,
    Sparkles 
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuthStore, useChatStore } from './state';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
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
    
    // Convert to uppercase to prevent case-sensitivity bugs ("active" vs "ACTIVE")
    const isPro = userInfo?.subscription_status?.toUpperCase() === "ACTIVE";
    const plan = isPro ? "Pro" : "Free";

    // Safely parse Firestore Date (handles live Timestamp, string, AND Zustand-serialized object)
    const parseExpiryDate = (paidUntil: any): Date | null => {
        if (!paidUntil) return null;
        // 1. Native Firestore Timestamp
        if (typeof paidUntil.toDate === 'function') return paidUntil.toDate();
        // 2. Serialized Firestore Timestamp from Zustand localStorage ({ seconds, nanoseconds })
        if (paidUntil.seconds) return new Date(paidUntil.seconds * 1000);
        // 3. Fallback for ISO strings or numbers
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
        <div className="relative w-full font-sans" ref={dropdownRef}>

            {/* Dropdown Menu (Pops UP) */}
            {isOpen && (
                <div className="absolute bottom-full left-0 mb-3 w-full min-w-[280px] bg-white dark:bg-[#18181b] border border-gray-200/80 dark:border-white/10 rounded-2xl shadow-2xl shadow-black/15 z-[100] p-2.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                    
                    {/* Header Section */}
                    <div className="p-3 mb-2 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl flex items-center gap-3 relative overflow-hidden">
                        
                        {/* Avatar */}
                        <div className="relative">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shrink-0 shadow-sm font-semibold text-white text-base">
                                {initials}
                            </div>
                            {/* Status Dot */}
                            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#18181b] ${isPro ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                        </div>

                        {/* Name & Plan info */}
                        <div className="flex-1 min-w-0">
                            <div className="font-bold text-gray-900 dark:text-white text-sm truncate">
                                {userInfo?.first_name} {userInfo?.last_name}
                            </div>
                            
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    {plan} Tier
                                </span>

                                {/* Days Left Badge */}
                                {isPro && (
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                        daysLeft <= 7 
                                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                                    }`}>
                                        <Clock size={10} />
                                        {daysLeft}d left
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Details List */}
                    <div className="px-1 py-1 space-y-0.5">
                        
                        {/* Phone */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                            <Phone size={16} className="text-gray-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                                <div className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Phone</div>
                                <div className="text-xs font-medium truncate">{userInfo?.phone_number || 'N/A'}</div>
                            </div>
                        </div>

                        {/* Education */}
                        <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                            <GraduationCap size={16} className="text-gray-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                                <div className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Education</div>
                                <div className="text-xs font-medium truncate">{userInfo?.level_of_education || 'N/A'}</div>
                            </div>
                        </div>

                        {/* Subscription Expiry Date (Only if active) */}
                        {isPro && (
                            <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                <Calendar size={16} className="text-gray-400 shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Active Until</div>
                                    <div className="text-xs font-medium truncate text-emerald-600 dark:text-emerald-400">
                                        {formattedExpiryDate}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-px w-full bg-gray-100 dark:bg-white/10 my-2"></div>

                    {/* Actions */}
                    <div className="px-1 space-y-1">
                        
                        {/* Dynamic Upgrade / Extend Action */}
                        <button 
                            onClick={() => { setIsOpen(false); navigate('/subscription'); }}
                            className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                isPro 
                                ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/20' 
                                : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/20 hover:opacity-95'
                            }`}
                        >
                            <div className="flex items-center gap-2.5">
                                {isPro ? <Sparkles size={16} className="text-violet-500" /> : <Rocket size={16} />}
                                <span>{isPro ? 'Extend Subscription' : 'Upgrade to Pro'}</span>
                            </div>
                            
                            {!isPro && (
                                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider">
                                    PRO
                                </span>
                            )}
                        </button>

                        {/* Log Out */}
                        <button 
                            onClick={handleLogOut}
                            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                            <LogOut size={16} strokeWidth={2} />
                            Log out
                        </button>
                    </div>
                </div>
            )}

            {/* Trigger Button (Sidebar User Card) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
                    isOpen 
                    ? 'bg-gray-100 dark:bg-white/10' 
                    : 'hover:bg-gray-100 dark:hover:bg-white/5'
                }`}
                aria-expanded={isOpen}
            >
                <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shrink-0 shadow-sm font-semibold text-white text-sm">
                        {initials}
                    </div>
                    {isPro && (
                        <div className="absolute -top-0.5 -right-0.5 bg-emerald-500 text-white rounded-full p-0.5 border border-white dark:border-[#09090b]">
                            <ShieldCheck size={10} strokeWidth={3} />
                        </div>
                    )}
                </div>

                <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1.5 font-medium">
                        <span>{plan} Account</span>
                        {isPro && daysLeft > 0 && (
                            <>
                                <span>•</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{daysLeft}d left</span>
                            </>
                        )}
                    </div>
                </div>

                <MoreHorizontal size={18} className="text-gray-400 shrink-0 mr-1" />
            </button>
        </div>
    );
};

export default Profile;