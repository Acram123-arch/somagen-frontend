import React, { useState, useEffect } from 'react';
import { Check, Circle, Eye, EyeOff, X, Loader2, AlertCircle, CheckCircle2, CircleDot } from 'lucide-react';
import EducationLevelDropdown from './educLevel';
import RoleDropdown from './RoleDropdown';
import api from '../services/api';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSignupSuccess: (phoneNumber: string) => void;
}

// Values must match the backend UserRole enum
type Role = "STUDENT" | "TEACHER";

type UserInfo = {
    first_name: string;
    last_name: string;
    phone_number: string;
    level_of_education: string;
    role: Role;
    uid: string;
}

// Same serif as the rest of the app's headlines; Georgia bold for the wordmark
//const HEADLINE_FONT = '"Times New Roman", Times, serif';
//const WORDMARK_FONT = 'Georgia, "Times New Roman", serif';

// Shared look (compact). 16px text keeps iOS Safari from zooming when a field is focused.
const inputBase = "w-full h-10 bg-[#FAF9F5] dark:bg-white/5 border rounded-lg px-3 text-[16px] text-gray-900 dark:text-white outline-none transition-colors focus:border-black focus:ring-2 focus:ring-black/10 dark:focus:border-violet-500 dark:focus:ring-violet-500/20 placeholder-gray-400 dark:placeholder-gray-500";
const labelBase = "block text-[13px] font-medium text-gray-800 dark:text-gray-200";
const borderOk = "border-black/10 dark:border-white/10";
const borderErr = "border-black dark:border-red-500";

export default function CreateUserSheet({ isOpen, onClose, onSignupSuccess }: Props) {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [EducLevel, setEducLevel] = useState("");
    const [role, setRole] = useState<Role | "">("");

    // UX States
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showValidationErrors, setShowValidationErrors] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const prefix = "+256";

    // Clear API error as soon as user types to correct it
    useEffect(() => {
        if (apiError) setApiError(null);
    }, [firstName, lastName, phone, password, EducLevel, role]);

    // Clean up state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setFirstName("");
                setLastName("");
                setPhone("");
                setPassword("");
                setEducLevel("");
                setRole("");
                setShowValidationErrors(false);
                setApiError(null);
                setIsSuccess(false);
            }, 300);
        }
    }, [isOpen]);

    // Helper evaluation states for real-time validation checks
    const isFirstNameInvalid = !firstName.trim();
    const isLastNameInvalid = !lastName.trim();
    // +256 followed by exactly 9 digits
    const isPhoneInvalid = phone.length !== prefix.length + 9;
    const isPasswordEmpty = !password;
    const isRoleInvalid = !role;

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Keep digits only, so the number always matches what the login screen builds
        let digits = e.target.value.replace(/\D/g, "");
        // Accept "0787..." or "256787..." and convert to the national 9 digits
        if (digits.startsWith("256") && digits.length > 9) digits = digits.slice(3);
        digits = digits.replace(/^0+/, "");

        setPhone(prefix + digits.slice(0, 9));
    };

    // Real-time Password Validation Requirements
    const passwordRequirements = [
        { regex: /.{8,}/, text: "At least 8 characters" },
        { regex: /[A-Z]/, text: "One uppercase letter" },
        { regex: /[a-z]/, text: "One lowercase letter" },
        { regex: /[0-9]/, text: "One number" },
        { regex: /[^A-Za-z0-9]/, text: "One special character" },
    ];

    const validatedChecks = passwordRequirements.map(req => ({
        text: req.text,
        isPassed: req.regex.test(password)
    }));

    const isPasswordStrong = validatedChecks.every(check => check.isPassed);

    const signupUser = async () => {
        setShowValidationErrors(true);

        if (isFirstNameInvalid || isLastNameInvalid || isPhoneInvalid || isRoleInvalid || !EducLevel || isPasswordEmpty) {
            setApiError("Please fill in all required fields.");
            return;
        }

        if (!isPasswordStrong) {
            setApiError("Please satisfy all password security rules.");
            return;
        }

        if (!navigator.onLine) {
            setApiError("You are offline. Please check your connection.");
            return;
        }

        setLoading(true);
        try {
            const userData = {
                first_name: firstName.toUpperCase(),
                last_name: lastName.toUpperCase(),
                phone_number: phone,
                password: password,
                level_of_education: EducLevel,
                role: role,
            };

            await api.post<UserInfo>(`/signup`, userData, {
                headers: { "Content-Type": "application/json" }
            });

            // Trigger inline success UI
            setIsSuccess(true);

            // Smoothly auto-advance after showing success message
            setTimeout(() => {
                onSignupSuccess(phone);
            }, 1500);

        } catch (err: any) {
            if (err.response) {
                if (err.response.status === 409) {
                    setApiError(err.response?.data?.detail || "Account already exists.");
                } else {
                    setApiError(err.response.data.detail || "Sign up failed.");
                }
            } else {
                setApiError("Could not connect to the server. Check your internet connection.");
            }
        } finally {
            setLoading(false);
        }
    }

    const points = [
        "Learn the toughest concepts covered in your class with step-by-step video tutorials.",
        "Become exam ready with thousands of exam-like practice questions and solutions.",
        "Spend less time studying by focusing on our targeted content recommendations."
    ];

    return (
        <div 
            className={`fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/40 transition-opacity duration-300 ${
                isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
            }`}
        >
            {/* Modal Container */}
            <div 
                className={`w-full max-w-3xl bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-xl shadow-xl overflow-hidden flex flex-col md:flex-row text-left transform transition-all duration-300 ${
                    isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                }`}
            >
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
                            Join SomaGen for free
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-[13px] mb-6 leading-relaxed">
                            Discover how we help thousands of students achieve better grades and master complex topics effortlessly.
                        </p>

                        <ul className="space-y-3.5">
                            {points.map((point, index) => (
                                <li key={index} className="flex flex-row justify-start items-start gap-2.5">
                                    <Check size={14} strokeWidth={2.5} className="mt-0.5 text-black dark:text-violet-400 shrink-0" />
                                    <p className="text-gray-700 dark:text-gray-300 text-[13px] leading-snug text-left">
                                        {point}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right: sign up form */}
                <div className="w-full md:w-7/12 flex flex-col relative">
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

                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-center">
                        {isSuccess ? (
                            /* --- SUCCESS STATE --- */
                            <div className="flex flex-col items-start justify-center py-6 animate-in fade-in duration-300">
                                <CheckCircle2 size={32} strokeWidth={1.75} className="text-black dark:text-emerald-400 mb-3" />
                                <h2
                                    //style={{ fontFamily: HEADLINE_FONT }}
                                    className="text-2xl font-normal text-gray-900 dark:text-white tracking-tight mb-1"
                                >
                                    Account created
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                    Welcome, {firstName}! Redirecting you to sign in...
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
                                        Create your account
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400 text-[13px] mt-1">
                                        Enter your details below to get started.
                                    </p>
                                </div>

                                <div className="space-y-2.5">
                                    {/* Name Grid */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className={labelBase}>First name</label>
                                            <input
                                                type="text"
                                                placeholder="John"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                className={`${inputBase} ${showValidationErrors && isFirstNameInvalid ? borderErr : borderOk}`}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelBase}>Last name</label>
                                            <input
                                                type="text"
                                                placeholder="Doe"
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                className={`${inputBase} ${showValidationErrors && isLastNameInvalid ? borderErr : borderOk}`}
                                            />
                                        </div>
                                    </div>

                                    {/* Phone Number with visual lock */}
                                    <div className="space-y-1">
                                        <label className={labelBase}>Phone number</label>
                                        <div className="relative flex items-center">
                                            <span className="absolute left-3 text-[15px] text-gray-500 dark:text-gray-400 font-medium pointer-events-none">
                                                {prefix}
                                            </span>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                placeholder="7XX XXX XXX"
                                                value={phone.replace(prefix, "")}
                                                onFocus={() => { if (phone === "") setPhone(prefix); }}
                                                onChange={handlePhoneChange}
                                                className={`${inputBase} pl-14 tracking-wide ${showValidationErrors && isPhoneInvalid ? borderErr : borderOk}`}
                                            />
                                        </div>
                                        <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                                            Use your own number that can receive SMS. We'll send a verification code to it if you ever need to reset your password.
                                        </p>
                                    </div>

                                    {/* Role + Education side by side on larger screens */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {/* Role: Student or Teacher */}
                                        <div className="space-y-1">
                                            <label className={labelBase}>I am a</label>
                                            <RoleDropdown
                                                value={role}
                                                onChange={(val) => setRole(val as Role)}
                                                hasError={showValidationErrors && isRoleInvalid}
                                            />
                                        </div>

                                        {/* Education Level (custom component) */}
                                        <div className="space-y-1">
                                            <label className={labelBase}>Education level</label>
                                            <EducationLevelDropdown 
                                                value={EducLevel} 
                                                onChange={setEducLevel} 
                                                hasError={showValidationErrors && !EducLevel}
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div className="space-y-1">
                                        <label className={labelBase}>Password</label>
                                        <div className="relative flex items-center">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Create a strong password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className={`${inputBase} pr-10 ${showValidationErrors && isPasswordEmpty ? borderErr : borderOk}`}
                                            />
                                            <button
                                                type="button"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                className="absolute right-1.5 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors focus:outline-none"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>

                                        {/* Real-time checklist */}
                                        {password.length > 0 && (
                                            <div className="rounded-lg px-2.5 py-2 mt-1.5 border border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03] animate-in fade-in duration-200">
                                                <ul className="grid grid-cols-2 gap-y-1 gap-x-3 text-[11px]">
                                                    {validatedChecks.map((check, index) => (
                                                        <li key={index} className={`flex items-center gap-1.5 transition-colors ${
                                                            check.isPassed ? 'text-black font-medium dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'
                                                        }`}>
                                                            {check.isPassed
                                                                ? <Check size={12} strokeWidth={3} className="shrink-0" />
                                                                : <Circle size={12} strokeWidth={2} className="shrink-0 opacity-50" />}
                                                            {check.text}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Error Message */}
                                {apiError && (
                                    <div role="alert" className="mt-3 px-3 py-2 bg-neutral-100 dark:bg-red-500/10 border border-black/20 dark:border-red-500/20 rounded-lg flex items-start gap-2 animate-in fade-in duration-200">
                                        <AlertCircle size={16} className="text-black dark:text-red-400 shrink-0 mt-0.5" />
                                        <p className="text-black dark:text-red-300 text-[13px] leading-snug">{apiError}</p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <div className="mt-4">
                                    <button
                                        onClick={signupUser}
                                        disabled={loading}
                                        className="w-full h-10 bg-black hover:bg-neutral-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <div className="flex items-center gap-2">
                                                <Loader2 size={18} className="animate-spin" />
                                                <span>Creating account...</span>
                                            </div>
                                        ) : (
                                            "Create account"
                                        )}
                                    </button>
                                </div>

                                {/* Footer Text */}
                                <p className="mt-3 text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                                    By signing up, you agree to our <a href="/terms" className="text-black dark:text-violet-400 underline underline-offset-2">Terms of use</a> and acknowledge our <a href="/privacy" className="text-black dark:text-violet-400 underline underline-offset-2">Privacy notice</a>.
                                </p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
