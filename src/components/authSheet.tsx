import { useEffect, useState } from 'react';
import { X, CircleDot } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import CreateUserSheet from './signup';
import AuthSheet from './signin';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

// Same serif as the rest of the app's headlines
const HEADLINE_FONT = 'ui-serif, Georgia, "Times New Roman", Times, serif';

export default function AuthGate({ isOpen, onClose }: Props) {
    const [signInOpen, setSignInOpen] = useState(false);
    const [signUpOpen, setSignUpOpen] = useState(false);
    const [userPhone, setUserPhone] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [videoFailed, setVideoFailed] = useState(false);

    // Fetch the video link the first time the gate opens
    useEffect(() => {
        if (!isOpen || videoUrl) return;

        getDoc(doc(db, 'videos', 'generate_item'))
            .then((snap) => {
                const url = snap.data()?.url;
                if (typeof url === 'string' && url) {
                    setVideoUrl(url);
                    setVideoFailed(false);
                } else {
                    setVideoFailed(true);
                }
            })
            .catch((error) => {
                console.error('Could not load video link:', error);
                setVideoFailed(true);
            });
    }, [isOpen, videoUrl]);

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
                className={`fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/40 transition-opacity duration-300 ${
                    isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                onClick={onClose}
            >
                <div 
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => e.stopPropagation()}
                    className={`w-full max-w-md max-h-[95dvh] overflow-hidden bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-xl p-5 sm:p-6 shadow-xl relative flex flex-col items-center text-center transform transition-all duration-300 ${
                        isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                    }`}
                >
                    {/* Close Button */}
                    <button 
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute top-2 right-2 z-10 p-1.5 rounded-lg transition-colors focus:outline-none bg-black/50 text-white hover:bg-black/70"
                    >
                        <X size={18} />
                    </button>

                    {/* Video container: matches the video's 16:9 shape so the whole frame is visible */}
                    <div className="relative -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-4 self-stretch aspect-video overflow-hidden bg-violet-50 dark:bg-violet-950/40">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <CircleDot
                                className={`text-violet-600 dark:text-violet-400 ${videoFailed ? '' : 'animate-pulse'}`}
                                size={32}
                                strokeWidth={2.5}
                            />
                        </div>

                        {/* Only mounted while open so it stops on close */}
                        {isOpen && videoUrl && !videoFailed && (
                            <video
                                src={videoUrl}
                                autoPlay
                                muted
                                loop
                                playsInline
                                preload="auto"
                                onError={() => setVideoFailed(true)}
                                aria-label="How to generate a practice item"
                                className="absolute inset-0 w-full h-full object-contain"
                            />
                        )}
                    </div>

                    <h2
                        style={{ fontFamily: HEADLINE_FONT }}
                        className="text-2xl font-normal text-gray-900 dark:text-white tracking-tight leading-tight"
                    >
                        Keep track of your journey
                    </h2>

                    <p className="mt-2 text-[13px] text-gray-600 dark:text-gray-400 leading-snug max-w-xs">
                        Save what you create, read books in the e-library, and pick up where you left off. Sign in to sync across all your devices.
                    </p>

                    {/* Actions */}
                    <div className="w-full mt-4 flex flex-col gap-2">
                        <button 
                            onClick={openSignin}
                            className="w-full h-10 shrink-0 bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center active:scale-[0.98]"
                        >
                            Sign in
                        </button>

                        <button 
                            onClick={openSignUp}
                            className="w-full h-10 shrink-0 bg-white dark:bg-transparent border border-black/15 dark:border-white/15 text-gray-900 dark:text-gray-100 rounded-lg font-medium text-sm hover:bg-black/[0.03] dark:hover:bg-white/10 transition-colors"
                        >
                            Create a free account
                        </button>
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
