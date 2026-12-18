import { useEffect, useRef, useState } from "react";
import { Loader2, X, Check, AlertCircle, CheckCircle2, Eye, EyeOff, CircleDot } from 'lucide-react';
import { useAuthStore } from "./state";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    initialPhone?: string; 
}

type AuthMode = "password" | "otp";

// Same serif as the rest of the app's headlines; Georgia bold for the wordmark
//const HEADLINE_FONT = '"Times New Roman", Times, serif';
//const WORDMARK_FONT = 'Georgia, "Times New Roman", serif';

// Shared look (compact). 16px text on inputs keeps iOS Safari from zooming when a field is focused.
const inputBase = "w-full h-10 bg-[#FAF9F5] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-lg px-3 text-[16px] text-gray-900 dark:text-white outline-none transition-colors focus:border-black focus:ring-2 focus:ring-black/10 dark:focus:border-violet-500 dark:focus:ring-violet-500/20 placeholder-gray-400 dark:placeholder-gray-500";
const labelBase = "block text-[13px] font-medium text-gray-800 dark:text-gray-200";
const primaryBtn = "w-full h-10 bg-black hover:bg-neutral-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed";
const secondaryBtn = "w-full h-10 bg-white dark:bg-transparent border border-black/15 dark:border-white/15 text-gray-900 dark:text-gray-100 rounded-lg font-medium text-sm hover:bg-black/[0.03] dark:hover:bg-white/10 transition-colors";
const linkBtn = "text-black dark:text-violet-400 font-medium text-[13px] underline underline-offset-4 hover:text-neutral-700 dark:hover:text-violet-300 transition-colors disabled:opacity-50";

export default function AuthSheet({ isOpen, onClose, initialPhone }: Props) {
    const [mode, setMode] = useState<AuthMode>("password");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [timer, setTimer] = useState(0);
    const [localError, setLocalError] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    // OTP State
    const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
    const otpRefs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null));

    const { confirm, SignInWithPhoneNumber, signInWithPassword, confirmCode, error, loading, setCode, resetError } = useAuthStore();
    const prefix = "+256";
    const isPhoneValid = phone.length === prefix.length + 9;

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
                setPassword("");
                setShowPassword(false);
                setMode("password");
                resetError();
            }, 300);
        }
    }, [isOpen, setCode, resetError]);

    const switchMode = (next: AuthMode) => {
        setMode(next);
        setLocalError("");
        resetError();
        setPassword("");
        setShowPassword(false);
        setOtp(Array(6).fill(""));
        setCode("");
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalError(""); // Clear errors on typing

        // Keep digits only, so the number always maps to the same account email
        let digits = e.target.value.replace(/\D/g, "");
        // Accept "0787..." or "256787..." and convert to the national 9 digits
        if (digits.startsWith("256") && digits.length > 9) digits = digits.slice(3);
        digits = digits.replace(/^0+/, "");

        setPhone(prefix + digits.slice(0, 9));
    };

    // --- PRIMARY: phone + password ---
    const handlePasswordLogin = async (e?: React.FormEvent) => {
        e?.preventDefault();
        setLocalError("");

        if (!navigator.onLine) {
            setLocalError("You are offline. Please check your connection.");
            return;
        }

        const ok = await signInWithPassword(phone, password);
        if (!ok) return; // the store has set a readable error

        setIsSuccess(true);

        // Delay close for visual feedback
        setTimeout(() => {
            onClose();
        }, 1500);
    };

    // --- SECONDARY: phone OTP ---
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

        // The store confirms the code once and sets the user. Confirming again here
        // would fail, because a verification code can only be used once.
        const ok = await confirmCode();
        if (!ok) return; // the store has set a readable error

        // Trigger Success UI instead of native alert
        setIsSuccess(true);

        // Delay close for visual feedback
        setTimeout(() => {
            onClose();
        }, 1500);
    };

    const points = [
        "Learn the toughest concepts covered in your class with step-by-step video tutorials.",
        "Become exam ready with thousands of exam-like practice questions and solutions.",
        "Spend less time studying by focusing on our targeted content recommendations."
    ];

    const phoneInput = (
        <div className="space-y-1">
            <label className={labelBase}>Phone number</label>
            <div className="relative flex items-center">
                {/* Visually fixed country code for better UX */}
                <span className="absolute left-3 text-[15px] text-gray-500 dark:text-gray-400 font-medium pointer-events-none">
                    {prefix}
                </span>
                <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="username"
                    placeholder="7XX XXX XXX"
                    value={phone.replace(prefix, "")}
                    onFocus={() => { if (phone === "") setPhone(prefix); }}
                    onChange={handlePhoneChange}
                    className={`${inputBase} pl-14 tracking-wide`}
                />
            </div>
        </div>
    );

    const errorBox = (message: string, extraClass = "") => (
        <div role="alert" className={`flex items-start gap-2 px-3 py-2 bg-neutral-100 dark:bg-red-500/10 border border-black/20 dark:border-red-500/20 rounded-lg animate-in fade-in ${extraClass}`}>
            <AlertCircle size={16} className="text-black dark:text-red-400 shrink-0 mt-0.5" />
            <p className="text-black dark:text-red-300 text-[13px] leading-snug">{message}</p>
        </div>
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/40 transition-opacity duration-300">

            <div className="w-full max-w-3xl max-h-[100dvh] sm:max-h-[90vh] bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-xl shadow-xl overflow-hidden flex flex-col md:flex-row text-left animate-in zoom-in-95 duration-300">

                {/* Left: calm explainer panel (hidden on small screens) */}
                <div className="hidden md:flex md:w-5/12 bg-[#F7F6F2] dark:bg-[#121214] border-r border-black/5 dark:border-white/10 p-7 flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <CircleDot size={20} strokeWidth={2.5} className="text-black dark:text-violet-400" />
                            <span 
                            //style={{ fontFamily: WORDMARK_FONT }} 
                            className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">SomaGen</span>
                        </div>

                        <h2
                            //style={{ fontFamily: HEADLINE_FONT }}
                            className="text-2xl font-normal text-gray-900 dark:text-white mb-3 leading-tight tracking-tight"
                        >
                            Unlock your learning potential
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-[13px] mb-6 leading-relaxed">
                            Pick up right where you left off. Access your personalized tutoring sessions, chat history, and study progress.
                        </p>

                        <ul className="space-y-3.5">
                            {points.map((point, index) => (
                                <li key={index} className="flex items-start gap-2.5">
                                    <Check size={14} strokeWidth={2.5} className="mt-0.5 text-black dark:text-violet-400 shrink-0" />
                                    <p className="text-gray-700 dark:text-gray-300 text-[13px] leading-snug text-left">
                                        {point}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right: authentication form */}
                <div className="w-full md:w-7/12 p-5 sm:p-7 relative flex flex-col justify-center overflow-y-auto custom-scrollbar">

                    {/* Close Button */}
                    {!isSuccess && (
                        <button
                            onClick={onClose}
                            aria-label="Close"
                            className="absolute top-2 right-2 p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors z-10 focus:outline-none"
                        >
                            <X size={18} />
                        </button>
                    )}

                    <div className="max-w-sm mx-auto w-full">
                        {isSuccess ? (
                            /* --- SUCCESS STATE --- */
                            <div className="flex flex-col items-start justify-center py-6 animate-in fade-in duration-300">
                                <CheckCircle2 size={32} strokeWidth={1.75} className="text-black dark:text-emerald-400 mb-3" />
                                <h2
                                    //style={{ fontFamily: HEADLINE_FONT }}
                                    className="text-2xl font-normal text-gray-900 dark:text-white tracking-tight mb-1"
                                >
                                    You're signed in
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                    Signing you in...
                                </p>
                            </div>
                        ) : (
                            /* --- FORM STATE --- */
                            <>
                                <div className="mb-4 pr-6">
                                    <h2
                                        //style={{ fontFamily: HEADLINE_FONT }}
                                        className="text-2xl font-normal text-gray-900 dark:text-white tracking-tight"
                                    >
                                        {mode === "password"
                                            ? "Log in to SomaGen"
                                            : confirm ? "Verify your number" : "Log in with a code"}
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400 text-[13px] mt-1">
                                        {mode === "password"
                                            ? "Enter your phone number and password."
                                            : confirm
                                                ? "Enter the 6-digit code sent to your phone."
                                                : "We'll text a verification code to your phone number."}
                                    </p>
                                </div>

                                {/* Firebase Recaptcha Container (kept mounted for the OTP flow) */}
                                <div id="recaptcha-container" className="flex justify-start mb-3 empty:hidden"></div>

                                {mode === "password" ? (
                                    /* --- PRIMARY: PHONE + PASSWORD --- */
                                    <form
                                        onSubmit={handlePasswordLogin}
                                        className="flex flex-col gap-3 animate-in fade-in duration-300"
                                    >
                                        {phoneInput}

                                        <div className="space-y-1">
                                            <label className={labelBase}>Password</label>
                                            <div className="relative flex items-center">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    autoComplete="current-password"
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={(e) => { setLocalError(""); setPassword(e.target.value); }}
                                                    className={`${inputBase} pr-10`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((s) => !s)}
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                    className="absolute right-1.5 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors focus:outline-none"
                                                >
                                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>

                                        {(error || localError) && errorBox((error || localError) as string)}

                                        <button
                                            type="submit"
                                            disabled={loading || !isPhoneValid || password.length === 0}
                                            className={`${primaryBtn} mt-0.5`}
                                        >
                                            {loading ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                "Log in"
                                            )}
                                        </button>

                                        <div className="flex items-center gap-3">
                                            <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">or</span>
                                            <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => switchMode("otp")}
                                            className={secondaryBtn}
                                        >
                                            Log in with a verification code
                                        </button>
                                    </form>
                                ) : !confirm ? (
                                    /* --- SECONDARY, STEP 1: PHONE INPUT --- */
                                    <div className="flex flex-col gap-3 animate-in fade-in duration-300">
                                        {phoneInput}

                                        {(error || localError) && errorBox((error || localError) as string)}

                                        <button
                                            onClick={triggerSmsSend}
                                            disabled={loading || !isPhoneValid}
                                            className={`${primaryBtn} mt-0.5`}
                                        >
                                            {loading ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                "Send code"
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => switchMode("password")}
                                            className={`${linkBtn} self-start`}
                                        >
                                            Use password instead
                                        </button>
                                    </div>
                                ) : (
                                    /* --- SECONDARY, STEP 2: VERIFICATION CODE (OTP) --- */
                                    <div className="flex flex-col gap-3 animate-in fade-in duration-300">
                                        <div className="space-y-1">
                                            <label className={labelBase}>Verification code</label>

                                            {/* 6-digit OTP boxes */}
                                            <div className="flex justify-between gap-1.5">
                                                {otp.map((digit, index) => (
                                                    <input
                                                        key={index}
                                                        ref={(el):any => (otpRefs.current[index] = el)}
                                                        type="text"
                                                        inputMode="numeric"
                                                        autoComplete={index === 0 ? "one-time-code" : "off"}
                                                        value={digit}
                                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                                        onPaste={handleOtpPaste}
                                                        className="w-full h-11 bg-[#FAF9F5] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-lg text-center text-[16px] font-semibold text-gray-900 dark:text-white outline-none transition-colors focus:border-black focus:ring-2 focus:ring-black/10 dark:focus:border-violet-500 dark:focus:ring-violet-500/20"
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        {(error || localError) && errorBox((error || localError) as string)}

                                        <button
                                            onClick={handleAuth}
                                            disabled={loading || otp.join("").length !== 6}
                                            className={primaryBtn}
                                        >
                                            {loading ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                "Verify and sign in"
                                            )}
                                        </button>

                                        {/* Resend countdown */}
                                        <div>
                                            {timer > 0 ? (
                                                <p className="text-gray-600 dark:text-gray-400 text-[13px]">
                                                    Didn't receive a code? Resend in <span className="font-mono font-semibold text-gray-900 dark:text-white ml-0.5">{formatTime(timer)}</span>
                                                </p>
                                            ) : (
                                                <button
                                                    onClick={triggerSmsSend}
                                                    disabled={loading}
                                                    className={linkBtn}
                                                >
                                                    Resend code
                                                </button>
                                            )}
                                        </div>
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
