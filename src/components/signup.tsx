import React, { useState, useEffect } from 'react';
import { Check, Circle, Eye, EyeOff, X, Loader2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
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

            await api.post<UserInfo>(`/signup/`, userData, {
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
            className={`fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm transition-all duration-300 font-sans ${
                isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
            }`}
        >
            {/* Modal Container */}
            <div 
                className={`w-full max-w-5xl max-h-[100dvh] sm:max-h-[90vh] bg-white dark:bg-[#121214] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row transform transition-all duration-300 ${
                    isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                }`}
            >
                {/* Left Side: Marketing/Explainer (Hidden on small screens) */}
                <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-violet-600 via-indigo-700 to-purple-900 p-10 flex-col justify-between relative overflow-hidden">
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-64 h-64 bg-blue-400 opacity-10 rounded-full blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold tracking-wide mb-6">
                            <Sparkles size={14} className="text-blue-300" />
                            Premium Learning
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                            Join Singularity for free
                        </h2>
                        <p className="text-indigo-100 text-sm mb-10 leading-relaxed">
                            Discover how we help thousands of students achieve better grades and master complex topics effortlessly.
                        </p>

                        <ul className="space-y-6">
                            {points.map((point, index) => (
                                <li key={index} className="flex flex-row justify-start items-start gap-4">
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

                {/* Right Side: Sign Up Form */}
                <div className="w-full md:w-7/12 flex flex-col relative max-h-full overflow-y-auto custom-scrollbar">
                    {/* Close Button */}
                    {!isSuccess && (
                        <button 
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors z-10 focus:outline-none"
                        >
                            <X size={20} className="text-gray-600 dark:text-gray-300" />
                        </button>
                    )}

                    <div className="p-6 sm:p-10 flex-1 flex flex-col justify-center">
                        {isSuccess ? (
                            /* --- SUCCESS STATE --- */
                            <div className="flex flex-col items-center justify-center py-10 animate-in fade-in zoom-in duration-300">
                                <div className="w-20 h-20 bg-green-100 dark:bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                                    <CheckCircle2 size={40} className="text-green-600 dark:text-green-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">
                                    Account Created!
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400 text-center">
                                    Welcome, {firstName}! Redirecting you to sign in...
                                </p>
                            </div>
                        ) : (
                            /* --- FORM STATE --- */
                            <>
                                <div className="mb-8">
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                                        Create your account
                                    </h2>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                                        Enter your details below to get started.
                                    </p>
                                </div>

                                <div className="space-y-5">
                                    {/* Name Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">First name</label>
                                            <input
                                                type="text"
                                                placeholder="John"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                className={`w-full h-12 bg-gray-50 dark:bg-white/5 border rounded-xl px-4 text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-gray-400 dark:placeholder-gray-500 ${
                                                    showValidationErrors && isFirstNameInvalid ? 'border-red-500' : 'border-gray-200 dark:border-white/10'
                                                }`}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Last name</label>
                                            <input
                                                type="text"
                                                placeholder="Doe"
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                className={`w-full h-12 bg-gray-50 dark:bg-white/5 border rounded-xl px-4 text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-gray-400 dark:placeholder-gray-500 ${
                                                    showValidationErrors && isLastNameInvalid ? 'border-red-500' : 'border-gray-200 dark:border-white/10'
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    {/* Phone Number with Visual Lock */}
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Phone number</label>
                                        <div className="relative flex items-center">
                                            <span className="absolute left-4 text-gray-500 dark:text-gray-400 font-medium pointer-events-none">
                                                {prefix}
                                            </span>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                placeholder="7XX XXX XXX"
                                                value={phone.replace(prefix, "")}
                                                onFocus={() => { if (phone === "") setPhone(prefix); }}
                                                onChange={handlePhoneChange}
                                                className={`w-full h-12 bg-gray-50 dark:bg-white/5 border rounded-xl pl-16 pr-4 text-gray-900 dark:text-white outline-none transition-all focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-gray-400 dark:placeholder-gray-500 tracking-wide font-medium ${
                                                    showValidationErrors && isPhoneInvalid ? 'border-red-500' : 'border-gray-200 dark:border-white/10'
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    {/* Role: Student or Teacher */}
                                    <div className="space-y-1.5">
                                        <RoleDropdown
                                            value={role}
                                            onChange={(val) => setRole(val as Role)}
                                            hasError={showValidationErrors && isRoleInvalid}
                                        />
                                    </div>

                                    {/* Education Level (Custom Component) */}
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Education level</label>
                                        <EducationLevelDropdown 
                                            value={EducLevel} 
                                            onChange={setEducLevel} 
                                            hasError={showValidationErrors && !EducLevel}
                                        />
                                    </div>

                                    {/* Password */}
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">Password</label>
                                        <div className={`relative flex items-center w-full h-12 bg-gray-50 dark:bg-white/5 border rounded-xl overflow-hidden transition-all focus-within:ring-2 focus-within:ring-violet-500/30 focus-within:border-violet-500 ${
                                            showValidationErrors && isPasswordEmpty ? 'border-red-500' : 'border-gray-200 dark:border-white/10'
                                        }`}>
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Create a strong password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full h-full bg-transparent outline-none px-4 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                                            />
                                            <button
                                                type="button"
                                                className="absolute right-2 p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors focus:outline-none"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>

                                        {/* Real-time Checklist */}
                                        {password.length > 0 && (
                                            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 mt-2 border border-gray-100 dark:border-gray-800 animate-in fade-in duration-200">
                                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-[11px] sm:text-xs">
                                                    {validatedChecks.map((check, index) => (
                                                        <li key={index} className={`flex items-center gap-1.5 transition-colors ${
                                                            check.isPassed ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500'
                                                        }`}>
                                                            <div className={`shrink-0 p-0.5 rounded-full ${
                                                                check.isPassed ? 'bg-emerald-100 dark:bg-emerald-500/20' : 'bg-gray-200 dark:bg-gray-700'
                                                            }`}>
                                                                {check.isPassed ? <Check size={10} strokeWidth={4} /> : <Circle size={10} strokeWidth={3} className="opacity-0" />}
                                                            </div>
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
                                    <div className="mt-6 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex items-center justify-center gap-2 animate-in fade-in duration-200">
                                        <AlertCircle size={18} className="text-red-600 dark:text-red-400 shrink-0" />
                                        <p className="text-red-600 dark:text-red-400 text-sm font-medium">{apiError}</p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <div className="mt-8">
                                    <button
                                        onClick={signupUser}
                                        disabled={loading}
                                        className="w-full h-12 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl font-semibold text-base transition-all duration-200 flex items-center justify-center shadow-lg shadow-violet-500/25 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
                                    >
                                        {loading ? (
                                            <div className="flex items-center gap-2">
                                                <Loader2 size={20} className="animate-spin text-white/80" />
                                                <span>Creating account...</span>
                                            </div>
                                        ) : (
                                            "Create Account"
                                        )}
                                    </button>
                                </div>

                                {/* Footer Text */}
                                <div className="mt-6 text-center">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                        By signing up, you agree to our <a href="#" className="text-violet-600 dark:text-violet-400 hover:underline">Terms of use</a> and acknowledge our <a href="#" className="text-violet-600 dark:text-violet-400 hover:underline">Privacy notice</a>.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
