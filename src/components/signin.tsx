import { useEffect, useRef, useState } from "react";
import { Loader2, X, Check, Sparkles } from 'lucide-react';
import { useAuthStore } from "./state";
import { auth } from "../utils/firebase.ts";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    initialPhone?: string; 
}

export default function AuthSheet({ isOpen, onClose, initialPhone }: Props) {
    const [phone, setPhone] = useState("");
    const [timer, setTimer] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    
    const { confirm, SignInWithPhoneNumber, confirmCode, error, loading, code, setCode, setUser, resendTimeout } = useAuthStore();
    const prefix = "+256";

    // Countdown Effect Logic
    useEffect(() => {
        if (timer > 0) {
            intervalRef.current = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0 && intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [timer]);

    // Reset timer when modal opens/closes cleanly
    useEffect(() => {
        if (!isOpen || !resendTimeout) {
            return;
        }
        
        const calculateTimeLeft = () => {
            const diff = Math.max(0, Math.round((resendTimeout - Date.now()) / 1000));
            setTimeLeft(diff);
            return diff;
        };
        
        const initialDiff = calculateTimeLeft();
        let intervalId: number | null = null;
        
        if (initialDiff > 0) {
            intervalId = window.setInterval(() => {
                const currentDiff = calculateTimeLeft();
                if (currentDiff <= 0 && intervalId) {
                    window.clearInterval(intervalId);
                }
            }, 1000);
        }
        return () => {
            if (intervalId) window.clearInterval(intervalId);
        }
    }, [isOpen, resendTimeout]);

    useEffect(() => {
        if (initialPhone) {
            setPhone(initialPhone);
        }
    }, [initialPhone]);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const text = e.target.value;
        if (text.length < prefix.length && text !== "") return;
        setPhone(text);
    };

    const triggerSmsSend = async () => {
        if (!navigator.onLine) {
            alert("You are offline. Please check your connection.");
            return;
        }

        const success = await SignInWithPhoneNumber(phone, 'recaptcha-container');
        if (success) {
            setTimer(120);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    const handleAuth = async () => {
        await confirmCode();
        if (!confirm) return;
        try {
            await confirm.confirm(code);
            onClose();
            setUser(auth.currentUser);
            alert("Signed in successfully!");
        } catch (error: any) {
            console.error("An error occurred during authentication. Please try again.");
        }
    };

    const points = [
        "Learn the toughest concepts covered in your class with step-by-step video tutorials.",
        "Become exam ready with thousands of exam-like practice questions and solutions.",
        "Spend less time studying by focusing on our targeted content recommendations."
    ];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-all duration-300 font-sans">
            
            <div className="w-full max-w-4xl bg-white dark:bg-[#121214] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row transform transition-all duration-300 animate-in zoom-in-95">
                
                {/* Left Side: Marketing/Explainer (Hidden on small screens) */}
                <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-violet-600 via-indigo-700 to-purple-900 p-10 flex-col justify-between relative overflow-hidden">
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-64 h-64 bg-blue-400 opacity-10 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold tracking-wide mb-6">
                            <Sparkles size={14} className="text-blue-300" />
                            Welcome Back
                        </div>
                        <h2 className="text-3xl font-bold mb-4 leading-tight">
                            Unlock your learning potential
                        </h2>
                        <p className="text-indigo-100 text-sm mb-10 leading-relaxed">
                            Pick up right where you left off. Access your personalized tutoring sessions, chat history, and study progress.
                        </p>
                        
                        <ul className="space-y-6">
                            {points.map((point, index) => (
                                <li key={index} className="flex items-start gap-4">
                                    <div className="mt-1 bg-white/20 p-1 rounded-full shrink-0">
                                        <Check size={12} className="text-white" strokeWidth={3} />
                                    </div>
                                    <p className="text-indigo-50/90 text-sm leading-relaxed text-left">
                                        {point}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Side: Authentication Form */}
                <div className="w-full md:w-7/12 p-6 sm:p-10 relative flex flex-col justify-center min-h-[450px]">
                    
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors z-10 focus:outline-none"
                    >
                        <X size={20} className="text-gray-600 dark:text-gray-300" />
                    </button>

                    <div className="max-w-sm mx-auto w-full">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                                {confirm ? "Verify your number" : "Log in to Singularity"}
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                                {confirm ? "Enter the 6-digit code sent to your phone." : "Enter your mobile phone number to continue."}
                            </p>
                        </div>

                        {/* Firebase Recaptcha Container */}
                        <div id="recaptcha-container" className="flex justify-center mb-4 empty:hidden"></div>

                        {!confirm ? (
                            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Phone number</label>
                                    <input
                                        type="tel"
                                        placeholder="+256 7XX XXX XXX"
                                        value={phone}
                                        onFocus={() => { if (phone === "") setPhone(prefix); }}
                                        onChange={handlePhoneChange}
                                        className="w-full h-12 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-gray-400"
                                    />
                                </div>
                                
                                <button
                                    onClick={triggerSmsSend}
                                    disabled={loading || phone.length < prefix.length + 5}
                                    className="w-full h-12 mt-2 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl font-semibold text-base transition-all duration-200 flex items-center justify-center shadow-lg shadow-violet-500/25 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    {loading ? (
                                        <Loader2 size={22} className="animate-spin text-white/80" />
                                    ) : (
                                        "Send Code"
                                    )}
                                </button>
                                
                                {error && (
                                    <div className="p-3 mt-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl">
                                        <p className="text-red-600 dark:text-red-400 text-sm font-medium text-center">{error}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-8 duration-500">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Verification Code</label>
                                    <input
                                        type="text"
                                        placeholder="• • • • • •"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        maxLength={6}
                                        className="w-full h-14 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-gray-300 dark:placeholder-gray-600 text-center text-2xl tracking-[0.5em] font-mono font-bold"
                                    />
                                </div>

                                <button
                                    onClick={handleAuth}
                                    disabled={loading || code.length !== 6}
                                    className="w-full h-12 mt-2 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl font-semibold text-base transition-all duration-200 flex items-center justify-center shadow-lg shadow-violet-500/25 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    {loading ? (
                                        <Loader2 size={22} className="animate-spin text-white/80" />
                                    ) : (
                                        "Verify & Sign In"
                                    )}
                                </button>

                                {/* Dynamic CountDown UI Element */}
                                <div className="text-center mt-2">
                                    {timeLeft > 0 ? (
                                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                                            Didn't receive code? Resend in <span className="font-mono font-bold text-violet-600 dark:text-violet-400 ml-1">{formatTime(timer)}</span>
                                        </p>
                                    ) : (
                                        <button
                                            onClick={triggerSmsSend}
                                            disabled={loading}
                                            className="text-violet-600 dark:text-violet-400 font-semibold text-sm hover:text-violet-700 dark:hover:text-violet-300 transition-colors disabled:opacity-50 hover:underline underline-offset-4"
                                        >
                                            Resend Code
                                        </button>
                                    )}
                                </div>

                                {error && (
                                    <div className="p-3 mt-1 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl">
                                        <p className="text-red-600 dark:text-red-400 text-sm font-medium text-center">{error}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}