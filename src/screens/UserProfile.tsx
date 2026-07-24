import { 
    GraduationCap, 
    LogOut, 
    Phone, 
    Rocket, 
    ChevronLeft, 
    Loader2, 
    AlertCircle,
    Calendar,
    Clock,
    Sparkles,
    ShieldCheck
} from 'lucide-react';
import { useAuthStore, useChatStore } from '../components/state';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const UserProfile = () => {
    const navigate = useNavigate();
    const { signOut, userInfo, fetchUser } = useAuthStore();
    const reset = useChatStore((state) => state.reset);

    // Logout UI States
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => { unsubscribe() };
    }, [fetchUser]);

    // Redirect to desktop layout if resized
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                navigate("/");
            }
        }
        handleResize(); // Check on mount
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [navigate]);

    const handleLogOut = async () => {
        setIsLoggingOut(true);
        try {
            await signOut();
            reset();
            setShowLogoutConfirm(false);
            navigate("/");
        } catch (error) {
            console.error("Error logging out:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    // Safely extract initials to prevent crashes on load
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();
    
    // Subscription Logic 
    const isPro = userInfo?.subscription_status?.toUpperCase() === "ACTIVE";
    const plan = isPro ? "Pro Plan" : "Free Plan";

    // Safely parse Firestore Date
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
        <div className="flex flex-col h-full w-full bg-gray-50 dark:bg-[#09090b] font-sans md:hidden overflow-y-auto relative">

            {/* Sticky Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-gray-50/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5">
                <button 
                    onClick={() => { navigate(-1) }}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl transition-colors text-sm font-semibold focus:outline-none hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-semibold text-gray-900 dark:text-white text-lg">Profile</span>
                <div className="w-10"></div> {/* Spacer for centering */}
            </div>

            <div className="px-5 pb-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">

                {/* Avatar & Basic Info Section */}
                <div className="flex flex-col items-center pt-8">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shadow-xl shadow-violet-500/20 mb-4 border-4 border-white dark:border-[#121214]">
                            <span className="font-bold text-white text-3xl tracking-wide">{initials}</span>
                        </div>
                        {isPro && (
                            <div className="absolute bottom-4 right-0 bg-emerald-500 text-white rounded-full p-1.5 border-4 border-white dark:border-[#121214]">
                                <ShieldCheck size={18} strokeWidth={3} />
                            </div>
                        )}
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </h2>

                    <div className="mt-3 flex items-center gap-2 text-xs font-bold tracking-wider">
                        <div className={`px-3 py-1.5 rounded-full ${isPro ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-300'}`}>
                            {plan.toUpperCase()}
                        </div>
                    </div>
                </div>

                {/* Account Details Section */}
                <div className="space-y-3">
                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">
                        Account Details
                    </h3>

                    <div className="bg-white dark:bg-[#121214] rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm">
                        {/* Phone Row */}
                        <div className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-white/5">
                            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
                                <Phone className="text-blue-600 dark:text-blue-400" size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Phone number</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                    {userInfo?.phone_number || 'Not provided'}
                                </p>
                            </div>
                        </div>

                        {/* Education Row - Border conditionally applied if Pro row exists */}
                        <div className={`flex items-center gap-4 p-4 ${isPro ? 'border-b border-gray-100 dark:border-white/5' : ''}`}>
                            <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center shrink-0">
                                <GraduationCap className="text-purple-600 dark:text-purple-400" size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Level of education</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                    {userInfo?.level_of_education || 'Not provided'}
                                </p>
                            </div>
                        </div>

                        {/* Subscription Expiry Date (Only if active) */}
                        {isPro && (
                            <div className="flex items-center justify-between gap-3 p-3">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                                        <Calendar className="text-emerald-600 dark:text-emerald-400" size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Active Until</p>
                                        <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 truncate">
                                            {formattedExpiryDate}
                                        </p>
                                    </div>
                                </div>
                                
                                {/* Badge moved to the far right */}
                                <div className="shrink-0">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                        daysLeft <= 7 
                                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                                    }`}>
                                        <Clock size={10} />
                                        {daysLeft}d left
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Actions Section */}
                <div className="space-y-3 pt-2">
                    <button 
                        onClick={() => navigate('/subscription')}
                        className={`w-full flex items-center justify-center gap-3 p-4 rounded-2xl font-semibold text-base transition-all active:translate-y-0.5 group ${
                            isPro 
                            ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/20' 
                            : 'bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white shadow-lg shadow-violet-500/25'
                        }`}
                    >
                        {isPro ? <Sparkles size={20} className="text-violet-500" /> : <Rocket size={20} className="group-hover:animate-pulse" />}
                        {isPro ? 'Extend Subscription' : 'Upgrade to Pro'}
                    </button>

                    <button 
                        onClick={() => setShowLogoutConfirm(true)}
                        className="w-full flex items-center justify-center gap-3 bg-white dark:bg-[#121214] border border-red-100 dark:border-red-500/20 hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 p-4 rounded-2xl font-semibold text-base transition-all active:translate-y-0.5"
                    >
                        <LogOut size={20} />
                        Log out
                    </button>
                </div>

            </div>

            {/* --- LOGOUT CONFIRMATION MODAL --- */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div 
                        className="bg-white dark:bg-[#121214] border border-gray-200 dark:border-white/10 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()} 
                    >
                        <div className="p-6">
                            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-4">
                                <AlertCircle className="text-red-600 dark:text-red-500" size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">Log Out</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                Are you sure you want to log out of your account? You will need to sign in again to access your chats.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5">
                            <button
                                disabled={isLoggingOut}
                                onClick={() => setShowLogoutConfirm(false)}
                                className="px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                disabled={isLoggingOut}
                                onClick={handleLogOut}
                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-xl transition-all disabled:opacity-50 min-w-[100px]"
                            >
                                {isLoggingOut ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        Logging out
                                    </>
                                ) : (
                                    <>
                                        <LogOut size={16} />
                                        Log Out
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserProfile;