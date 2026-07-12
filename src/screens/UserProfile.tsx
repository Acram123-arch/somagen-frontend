import { GraduationCap, LogOut, Phone, Rocket, ChevronLeft, Loader2, AlertCircle } from 'lucide-react';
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
            // No native alert() - just a smooth transition to the home screen
        } catch (error) {
            console.error("Error logging out:", error);
            // In a full app, you would use a Toast notification here instead of an alert
        } finally {
            setIsLoggingOut(false);
        }
    };

    // Safely extract initials to prevent crashes on load
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();
    // payment plan
    const plan = userInfo?.subscription_status === "ACTIVE" ? "Pro Plan" : "Free Plan";
    return (
        <div className="flex flex-col h-full w-full bg-gray-50 dark:bg-[#09090b] font-sans md:hidden overflow-y-auto relative">

            {/* Sticky Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-gray-50/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5">
                <button 
                    onClick={() => { navigate(-1) }}
                    className={`flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl transition-colors text-sm font-semibold focus:outline-none
                        hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300
                    }`}
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-semibold text-gray-900 dark:text-white text-lg">Profile</span>
                <div className="w-10"></div> {/* Spacer for centering */}
            </div>

            <div className="px-5 pb-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">

                {/* Avatar & Basic Info Section */}
                <div className="flex flex-col items-center pt-8">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shadow-xl shadow-violet-500/20 mb-4 border-4 border-white dark:border-[#121214]">
                        <span className="font-bold text-white text-3xl tracking-wide">{initials}</span>
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </h2>

                    <div className="mt-3 inline-flex items-center justify-center bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-bold px-3 py-1.5 rounded-full tracking-wider">
                        {plan.toUpperCase()}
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

                        {/* Education Row */}
                        <div className="flex items-center gap-4 p-4">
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
                    </div>
                </div>

                {/* Actions Section */}
                <div className="space-y-3 pt-2">
                    <button 
                        onClick={() => navigate('/subscription')}
                        className="w-full flex items-center justify-center gap-3 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white p-4 rounded-2xl font-semibold text-base transition-all shadow-lg shadow-violet-500/25 active:translate-y-0.5 group"
                    >
                        <Rocket size={20} className="group-hover:animate-pulse" />
                        Upgrade to Pro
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
                        onClick={(e) => e.stopPropagation()} // Prevent accidental closes by clicking inside the box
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

                        {/* Modal Actions */}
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