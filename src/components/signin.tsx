import { useEffect, useRef, useState } from "react";
import { Loader2, X, Check, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from "./state";
import { auth } from "../utils/firebase";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    initialPhone?: string; 
}

export default function AuthSheet({ isOpen, onClose, initialPhone }: Props) {
    const [phone, setPhone] = useState("");
    const [timer, setTimer] = useState(0);
    const [localError, setLocalError] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    
    // OTP State
    const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
    const otpRefs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null));

    const { confirm, SignInWithPhoneNumber, confirmCode, error, loading, setCode, setUser } = useAuthStore();
    const prefix = "+256";

    // Countdown Effect Logic (Unified)
    useEffect(() => {
        let intervalId: number;
        if (timer > 0) {
            intervalId = window.setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => {
            if (intervalId) window.clearInterval(intervalId);
        };
    }, [timer]);

    useEffect(() => {
        if (initialPhone) {
            setPhone(initialPhone);
        }
    }, [initialPhone]);

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setIsSuccess(false);
                setLocalError("");
                setOtp(Array(6).fill(""));
                setCode("");
            }, 300);
        }
    }, [isOpen, setCode]);

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalError(""); // Clear errors on typing
        let text = e.target.value;
        // Ensure prefix stays intact
        if (!text.startsWith(prefix)) {
            text = prefix + text.replace(prefix, "");
        }
        setPhone(text);
    };

    const triggerSmsSend = async () => {
        setLocalError("");
        if (!navigator.onLine) {
            setLocalError("You are offline. Please check your connection.");
            return;
        }

        const success = await SignInWithPhoneNumber(phone, 'recaptcha-container');
        if (success) {
            setTimer(120);
            setOtp(Array(6).fill("")); // Reset OTP fields for new code
            setCode("");
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // --- OTP Handling ---
    const handleOtpChange = (index: number, value: string) => {
        if (isNaN(Number(value))) return;
        
        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1); // Take only the last typed character
        setOtp(newOtp);
        setCode(newOtp.join(""));

        // Auto-advance
        if (value !== "" && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && otp[index] === "" && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
        if (pastedData.length === 0) return;

        const newOtp = [...otp];
        pastedData.forEach((char, i) => {
            if (i < 6) newOtp[i] = char;
        });
        setOtp(newOtp);
        setCode(newOtp.join(""));

        // Focus appropriate input after paste
        const focusIndex = pastedData.length < 6 ? pastedData.length : 5;
        otpRefs.current[focusIndex]?.focus();
    };

    const handleAuth = async () => {
        if (!confirm) return;
        setLocalError("");
        try {
            await confirmCode();
            const currentCode = otp.join("");
            await confirm.confirm(currentCode);
            
            // Trigger Success UI instead of native alert
            setIsSuccess(true);
            setUser(auth.currentUser);
            
            // Delay close for visual feedback
            setTimeout(() => {
                onClose();
            }, 1500);

        } catch (error: any) {
            console.error("Authentication error:", error);
            // Error is likely handled by the store, but we set a fallback just in case
        }
    };

    const points = [
        "Learn the toughest concepts covered in your class with step-by-step video tutorials.",
        "Become exam ready with thousands of exam-like practice questions and solutions.",
        "Spend less time studying by focusing on our targeted content recommendations."
    ];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm transition-all duration-300 font-sans">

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
                        <h2 className="text-3xl font-bold mb-4 leading-tight text-white">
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
                    {!isSuccess && (
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors z-10 focus:outline-none"
                        >
                            <X size={20} className="text-gray-600 dark:text-gray-300" />
                        </button>
                    )}

                    <div className="max-w-sm mx-auto w-full">
                        {isSuccess ? (
                            /* --- SUCCESS STATE --- */
                            <div className="flex flex-col items-center justify-center py-10 animate-in fade-in zoom-in duration-300">
                                <div className="w-20 h-20 bg-green-100 dark:bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                                    <CheckCircle2 size={40} className="text-green-600 dark:text-green-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">
                                    Verified Successfully
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400 text-center">
                                    Signing you in...
                                </p>
                            </div>
                        ) : (
                            /* --- FORM STATE --- */
                            <>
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
                                    /* --- STEP 1: PHONE INPUT --- */
                                    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Phone number</label>
                                            <div className="relative flex items-center">
                                                {/* Visually fixed country code for better UX */}
                                                <span className="absolute left-4 text-gray-500 dark:text-gray-400 font-medium pointer-events-none">
                                                    {prefix}
                                                </span>
                                                <input
                                                    type="tel"
                                                    placeholder="7XX XXX XXX"
                                                    value={phone.replace(prefix, "")}
                                                    onFocus={() => { if (phone === "") setPhone(prefix); }}
                                                    onChange={handlePhoneChange}
                                                    className="w-full h-12 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl pl-16 pr-4 text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-gray-400 tracking-wide font-medium"
                                                />
                                            </div>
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

                                        {(error || localError) && (
                                            <div className="flex items-center gap-2 p-3 mt-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl animate-in fade-in">
                                                <AlertCircle size={18} className="text-red-600 dark:text-red-400 shrink-0" />
                                                <p className="text-red-600 dark:text-red-400 text-sm font-medium">{error || localError}</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    /* --- STEP 2: VERIFICATION CODE (OTP) --- */
                                    <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-right-8 duration-500">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Verification Code</label>
                                            
                                            {/* 6-Digit OTP Boxes */}
                                            <div className="flex justify-between gap-2">
                                                {otp.map((digit, index) => (
                                                    <input
                                                        key={index}
                                                        ref={(el):any => (otpRefs.current[index] = el)}
                                                        type="text"
                                                        inputMode="numeric"
                                                        value={digit}
                                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                                        onPaste={handleOtpPaste}
                                                        className="w-full h-14 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-center text-xl font-bold text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 focus:bg-white dark:focus:bg-[#1a1a1c]"
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleAuth}
                                            disabled={loading || otp.join("").length !== 6}
                                            className="w-full h-12 mt-1 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl font-semibold text-base transition-all duration-200 flex items-center justify-center shadow-lg shadow-violet-500/25 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
                                        >
                                            {loading ? (
                                                <Loader2 size={22} className="animate-spin text-white/80" />
                                            ) : (
                                                "Verify & Sign In"
                                            )}
                                        </button>

                                        {/* Dynamic CountDown UI Element */}
                                        <div className="text-center mt-1">
                                            {timer > 0 ? (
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

                                        {(error || localError) && (
                                            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl animate-in fade-in">
                                                <AlertCircle size={18} className="text-red-600 dark:text-red-400 shrink-0" />
                                                <p className="text-red-600 dark:text-red-400 text-sm font-medium">{error || localError}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}