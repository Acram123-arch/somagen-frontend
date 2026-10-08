import { 
    GraduationCap, 
    LogOut, 
    Phone, 
    Rocket, 
    ChevronsUpDown, 
    Calendar, 
    Clock,
    Sparkles 
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuthStore, useChatStore } from './state';
import { useNavigate } from 'react-router-dom';

// Shared row styles for the popover (flat, compact, like Claude's account menu)
const menuRow = "flex items-center justify-start gap-3 w-full h-9 px-3 rounded-lg text-sm text-left text-gray-800 dark:text-gray-200 hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors";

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
        <div className="relative w-full text-left" ref={dropdownRef}>

            {/* Popover (pops UP) */}
            {isOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-full min-w-[260px] bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 z-[100] p-1.5 animate-in fade-in slide-in-from-bottom-1 duration-150">

                    {/* Account summary (muted, like the email line in Claude) */}
                    <div className="px-3 pt-2 pb-2.5">
                        <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {userInfo?.first_name} {userInfo?.last_name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{plan} plan</span>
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
                        <div className="flex items-center justify-start gap-3 px-3 py-1.5 text-left">
                            <Phone size={16} strokeWidth={1.75} className="text-gray-500 dark:text-gray-400 shrink-0" />
                            <div className="min-w-0">
                                <div className="text-[18px] leading-none text-gray-500 dark:text-gray-400">Phone</div>
                                <div className="text-[13px] text-gray-800 dark:text-gray-200 truncate mt-1">{userInfo?.phone_number || 'N/A'}</div>
                            </div>
                        </div>

                        <div className="flex items-center justify-start gap-3 px-3 py-1.5 text-left">
                            <GraduationCap size={16} strokeWidth={1.75} className="text-gray-500 dark:text-gray-400 shrink-0" />
                            <div className="min-w-0">
                                <div className="text-[18px] leading-none text-gray-500 dark:text-gray-400">Education</div>
                                <div className="text-[13px] text-gray-800 dark:text-gray-200 truncate mt-1">{userInfo?.level_of_education || 'N/A'}</div>
                            </div>
                        </div>

                        {/* Subscription expiry (only if active) */}
                        {isPro && (
                            <div className="flex items-center justify-start gap-3 px-3 py-1.5 text-left">
                                <Calendar size={16} strokeWidth={1.75} className="text-gray-500 dark:text-gray-400 shrink-0" />
                                <div className="min-w-0">
                                    <div className="text-[18px] leading-none text-gray-500 dark:text-gray-400">Active until</div>
                                    <div className="text-[13px] text-gray-800 dark:text-gray-200 truncate mt-1">{formattedExpiryDate}</div>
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
                                ? <Sparkles size={16} strokeWidth={1.75} className="text-violet-600 dark:text-violet-400 shrink-0" />
                                : <Rocket size={16} strokeWidth={1.75} className="text-violet-600 dark:text-violet-400 shrink-0" />}
                            <span className="text-[18px] leading-none text-gray-500 dark:text-gray-400">{isPro ? 'Extend subscription' : 'Upgrade to Pro'}</span>
                        </button>

                        <button
                            onClick={handleLogOut}
                            className={menuRow}
                        >
                            <LogOut size={16} strokeWidth={1.75} className="text-gray-500 dark:text-gray-400 shrink-0" />
                            <span className='text-[18px] leading-none text-gray-500 dark:text-gray-400'>Log out</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Trigger: account card (like Claude's bottom-left user card) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-start gap-3 p-2 rounded-xl text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 ${
                    isOpen 
                    ? 'bg-black/[0.06] dark:bg-white/10' 
                    : 'hover:bg-black/[0.04] dark:hover:bg-white/5'
                }`}
                aria-expanded={isOpen}
                aria-haspopup="menu"
            >
                <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center shrink-0 font-semibold text-white text-xs tracking-wide">
                    {initials || '??'}
                </div>

                <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate leading-tight">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {plan} plan
                        {isPro && daysLeft > 0 && <span> · {daysLeft}d left</span>}
                    </div>
                </div>

                <ChevronsUpDown size={16} className="text-gray-400 shrink-0" />
            </button>
        </div>
    );
};

export default Profile;
