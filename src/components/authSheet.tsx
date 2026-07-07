import { useState } from 'react';
import { X, Sparkles, CircleDot } from 'lucide-react';

// Keep your original import names
import CreateUserSheet from './signup';
import AuthSheet from './signin';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function AuthGate({ isOpen, onClose }: Props) {
    const [signInOpen, setSignInOpen] = useState(false);
    const [signUpOpen, setSignUpOpen] = useState(false);
    const [userPhone, setUserPhone] = useState("");

    // Handle transition between signup and signin
    const handleSignupSuccess = (phone: string) => {
        setSignUpOpen(false); // closes signup sheet
        setUserPhone(phone); // saves phone number
        
        // Slight delay for smooth transition
        setTimeout(() => {
            setSignInOpen(true);
        }, 300);
    };

    const openSignin = () => {
        onClose(); // Hide this main gate modal
        setTimeout(() => {
            setSignInOpen(true);
        }, 200);
    };

    const openSignUp = () => {
        onClose(); // Hide this main gate modal
        setTimeout(() => {
            setSignUpOpen(true);
        }, 200);
    };

    return (
        <>
            {/* AUTH GATE MODAL */}
            <div 
                className={`fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-all duration-300 font-sans ${
                    isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
            >
                <div 
                    className={`w-full max-w-md bg-white dark:bg-[#121214] border border-gray-200/60 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative flex flex-col items-center text-center transform transition-all duration-300 ${
                        isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                    }`}
                >
                    {/* Close Button */}
                    <button 
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors focus:outline-none"
                    >
                        <X size={20} strokeWidth={2.5} />
                    </button>

                    {/* Decorative Icon */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-blue-500 flex items-center justify-center shadow-lg shadow-violet-500/20 mb-6 mt-2">
                        <CircleDot className="text-white" size={28} strokeWidth={3} />
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight leading-tight">
                        Keep track of your journey!
                    </h2>
                    
                    <p className="mt-3 text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed max-w-[320px]">
                        Track what you learned, test what you know, and master difficult concepts faster. Sign in to sync across devices.
                    </p>

                    {/* Primary Actions */}
                    <div className="w-full mt-8 space-y-4 flex flex-col items-center">
                        <button 
                            onClick={openSignin}
                            className="w-full sm:w-[85%] h-12 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl font-semibold text-base transition-all duration-200 flex items-center justify-center shadow-lg shadow-violet-500/25 hover:-translate-y-0.5 active:translate-y-0"
                        >
                            Sign in
                        </button>

                        <div className="flex flex-col items-center gap-1.5 pt-2">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Don't have an account?
                            </span>
                            <button 
                                onClick={openSignUp}
                                className="text-violet-600 dark:text-violet-400 font-semibold text-sm hover:text-violet-700 dark:hover:text-violet-300 transition-colors hover:underline underline-offset-4"
                            >
                                Sign up for free
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* CHILD MODALS */}
            <AuthSheet
                isOpen={signInOpen} 
                onClose={() => setSignInOpen(false)} 
                initialPhone={userPhone}
            />
            <CreateUserSheet 
                isOpen={signUpOpen} 
                onClose={() => setSignUpOpen(false)} 
                onSignupSuccess={handleSignupSuccess}
            />
        </>
    );
}