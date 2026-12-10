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
//const HEADLINE_FONT = '"Times New Roman", Times, serif';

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

    // Show the container right away; only drop it if loading fails
    const showVideo = !videoFailed;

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
                className={`fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/40 transition-opacity duration-300 ${
                    isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                onClick={onClose}
            >
                <div 
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => e.stopPropagation()}
                    className={`w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl relative flex flex-col items-start text-left transform transition-all duration-300 ${
                        isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                    }`}
                >
                    {/* Close Button */}
                    <button 
                        onClick={onClose}
                        aria-label="Close"
                        className={`absolute top-3 right-3 z-10 p-2 rounded-lg transition-colors focus:outline-none ${
                            showVideo
                                ? 'bg-black/50 text-white hover:bg-black/70'
                                : 'text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                    >
                        <X size={20} />
                    </button>

                    {showVideo ? (
                        // Edge-to-edge video; only mounted while open so it stops on close
                        <div className="relative -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-5 self-stretch shrink-0 aspect-video bg-[#faf9f6]">
                            {/* Placeholder, covered once the video paints */}
                            <div className="absolute inset-0 animate-pulse bg-black/5" />

                            {isOpen && videoUrl && (
                                <video
                                    src={videoUrl}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    preload="auto"
                                    onError={() => setVideoFailed(true)}
                                    aria-label="How to generate a practice item"
                                    className="relative w-full h-full object-cover"
                                />
                            )}
                        </div>
                    ) : (
                        // Logo mark, shown if the video can't be loaded
                        <CircleDot className="text-violet-600 dark:text-violet-400 mb-5" size={32} strokeWidth={2.5} />
                    )}

                    <h2
                        //style={{ fontFamily: HEADLINE_FONT }}
                        className="text-3xl sm:text-4xl font-normal text-gray-900 dark:text-white tracking-tight leading-tight pr-6"
                    >
                        Keep track of your journey
                    </h2>

                    <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                        Save what you create, read books in the e-library, and pick up where you left off. Sign in to sync across all your devices.
                    </p>

                    {/* Actions */}
                    <div className="w-full mt-7 flex flex-col gap-3">
                        <button 
                            onClick={openSignin}
                            className="w-full h-12 shrink-0 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium text-[15px] transition-all duration-200 flex items-center justify-center active:scale-[0.98]"
                        >
                            Sign in
                        </button>

                        <button 
                            onClick={openSignUp}
                            className="w-full h-12 shrink-0 bg-white dark:bg-transparent border border-black/15 dark:border-white/15 text-gray-900 dark:text-gray-100 rounded-xl font-medium text-[15px] hover:bg-black/[0.03] dark:hover:bg-white/10 transition-colors"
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
