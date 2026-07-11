import { GraduationCap, LogOut, Phone, Rocket, MoreHorizontal } from 'lucide-react';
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
            // Slight delay before alert for a smoother UI experience
            setTimeout(() => alert("Logged out successfully"), 100);
        } catch (error) {
            console.error("Error logging out:", error);
            alert("Error logging out. Please try again.");
        }
    };

    if (!user) return null;

    // Safely extract initials
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();
    // payment plan
    const plan = userInfo?.subscription_status === "ACTIVE" ? "Pro Plan" : "Free Plan";
    return (
        <div className="relative w-full font-sans" ref={dropdownRef}>
            
            {/* Dropdown Menu (Pops UP) */}
            {isOpen && (
                <div
                    className="absolute bottom-full left-0 mb-3 w-full min-w-[260px] bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl shadow-black/10 z-[100] p-2 animate-in fade-in slide-in-from-bottom-2 duration-200"
                >
                    {/* Header Section */}
                    <div className="flex items-center gap-3 p-3 mb-2 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                            <span className="font-semibold text-white text-sm">{initials}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                                {userInfo?.first_name} {userInfo?.last_name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {plan}
                            </div>
                        </div>
                    </div>

                    {/* Info Section */}
                    <div className="px-1 pb-2 space-y-1">
                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-700 dark:text-gray-300">
                            <Phone size={18} className="text-gray-400" />
                            <div className="flex-1 min-w-0">
                                <div className="text-xs text-gray-500 dark:text-gray-400">Phone number</div>
                                <div className="text-sm font-medium truncate">{userInfo?.phone_number || 'N/A'}</div>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-700 dark:text-gray-300">
                            <GraduationCap size={18} className="text-gray-400" />
                            <div className="flex-1 min-w-0">
                                <div className="text-xs text-gray-500 dark:text-gray-400">Education</div>
                                <div className="text-sm font-medium truncate">{userInfo?.level_of_education || 'N/A'}</div>
                            </div>
                        </div>
                    </div>

                    <div className="h-px w-full bg-gray-100 dark:bg-gray-800 my-1"></div>

                    {/* Action Section */}
                    <div className="px-1 pt-2 space-y-1">
                        <button 
                            onClick={() => {setIsOpen(false);navigate('/subscription')}}
                            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-colors group"
                        >
                            <Rocket size={18} className="text-violet-500 group-hover:animate-pulse" strokeWidth={2} />
                            Upgrade to Pro
                        </button>

                        <button 
                            onClick={handleLogOut}
                            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                            <LogOut size={18} strokeWidth={2} />
                            Log out
                        </button>
                    </div>
                </div>
            )}

            {/* Trigger Button (Sidebar User Card) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center gap-3 p-2 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
                    isOpen 
                    ? 'bg-gray-100 dark:bg-white/10' 
                    : 'hover:bg-gray-100 dark:hover:bg-white/5'
                }`}
                aria-expanded={isOpen}
            >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="font-medium text-white text-sm">{initials}</span>
                </div>
                
                <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        Free Account
                    </div>
                </div>

                <MoreHorizontal size={18} className="text-gray-400 shrink-0 mr-1" />
            </button>
        </div>
    );
};

export default Profile;