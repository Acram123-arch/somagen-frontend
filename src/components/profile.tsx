import {
    GraduationCap,
    LogOut,
    Phone,
    Rocket,
    ChevronsUpDown,
    Calendar,
    Clock,
    Sparkles,
    Trash2,
    Loader2,
    UserCog
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { ElementType } from 'react';
import { createPortal } from 'react-dom';
import { useAuthStore, useChatStore } from './state';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // adjust to wherever your axios file lives

// Shared row styles for the popover (flat, compact, like Claude's account menu)
const menuRow = "flex items-center justify-start gap-3 lg:gap-2.5 w-full h-9 lg:h-8 px-3 rounded-lg text-sm text-left text-gray-800 dark:text-gray-200 hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors";

type Option<T extends string> = { value: T; label: string };

// Values must match exactly what the backend stores / accepts
const EDUCATION_OPTIONS: Option<string>[] = [
    { value: 'O level', label: 'O Level' },
    { value: 'A level', label: 'A Level' },
];
const ROLE_OPTIONS: Option<string>[] = [
    { value: 'STUDENT', label: 'Student' },
    { value: 'TEACHER', label: 'Teacher' },
];

// Sliding segmented toggle
const SlidingToggle = <T extends string>({
    options,
    value,
    onChange,
    disabled,
    label,
}: {
    options: Option<T>[];
    value?: T | null;
    onChange: (v: T) => void;
    disabled?: boolean;
    label: string;
}) => {
    const idx = options.findIndex((o) => o.value === value);
    return (
        <div
            role="radiogroup"
            aria-label={label}
            className={`relative grid h-8 lg:h-7 p-[3px] rounded-lg bg-black/[0.06] dark:bg-white/[0.08] transition-opacity ${disabled ? 'opacity-60' : ''}`}
            style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
        >
            {idx >= 0 && (
                <div
                    aria-hidden
                    className="absolute top-[3px] bottom-[3px] left-[3px] rounded-md bg-white dark:bg-[#3f3f46] shadow-sm ring-1 ring-black/5 dark:ring-white/10 transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
                    style={{
                        width: `calc((100% - 6px) / ${options.length})`,
                        transform: `translateX(${idx * 100}%)`,
                    }}
                />
            )}
            {options.map((o) => {
                const active = o.value === value;
                return (
                    <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={disabled}
                        onClick={() => !active && onChange(o.value)}
                        className={`relative z-10 flex items-center justify-center rounded-md text-[13px] lg:text-[12px] font-medium whitespace-nowrap transition-colors active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 dark:focus-visible:ring-white/40 ${
                            active
                                ? 'text-gray-900 dark:text-white'
                                : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                        }`}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
};

// A popover row laid out like Phone / Active until: icon on the left,
// label on top, toggle underneath (aligned with the label text)
const ToggleRow = <T extends string>({
    icon: Icon,
    label,
    options,
    value,
    onChange,
    disabled,
}: {
    icon: ElementType;
    label: string;
    options: Option<T>[];
    value?: T | null;
    onChange: (v: T) => void;
    disabled?: boolean;
}) => (
    <div className="flex items-start justify-start gap-3 lg:gap-2.5 px-3 py-1.5 lg:py-1 text-left">
        <Icon size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0 mt-px" />
        <div className="flex-1 min-w-0">
            <div className="text-[18px] lg:text-[13px] leading-none text-gray-500 dark:text-gray-400">{label}</div>
            <div className="mt-2 lg:mt-1.5">
                <SlidingToggle label={label} options={options} value={value} onChange={onChange} disabled={disabled} />
            </div>
        </div>
    </div>
);

const Profile = () => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Delete account UI states
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const canDelete = deleteConfirmText.trim().toUpperCase() === 'DELETE';

    // Profile update states (optimistic overrides)
    const [eduOverride, setEduOverride] = useState<string | null>(null);
    const [roleOverride, setRoleOverride] = useState<string | null>(null);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);

    const { signOut, user, fetchUser, userInfo } = useAuthStore();
    const reset = useChatStore((state) => state.reset);
    const navigate = useNavigate();

    const currentEducation = eduOverride ?? userInfo?.level_of_education ?? null;
    const currentRole = roleOverride ?? (userInfo as any)?.role ?? 'STUDENT';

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

    // Close on Escape (popover, and delete modal when not mid-request)
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setIsOpen(false);
            if (!isDeleting) setShowDeleteConfirm(false);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isDeleting]);

    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => unsubscribe();
    }, [fetchUser]);

    const updateProfile = async (patch: { level_of_education?: string; role?: string }) => {
        setProfileError(null);
        setIsSavingProfile(true);
        if (patch.level_of_education) setEduOverride(patch.level_of_education);
        if (patch.role) setRoleOverride(patch.role);
        try {
            await api.patch('/update_education', patch); // add your router prefix if it has one
        } catch (error) {
            console.error('Error updating profile:', error);
            // revert optimistic change
            if (patch.level_of_education) setEduOverride(null);
            if (patch.role) setRoleOverride(null);
            setProfileError('Could not update profile. Please try again.');
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handleLogOut = async () => {
        try {
            await signOut();
            setIsOpen(false);
            reset();
            navigate("/");
            setTimeout(() => alert("Logged out successfully"), 100);
        } catch (error) {
            console.error("Error logging out:", error);
            alert("Error logging out. Please try again.");
        }
    };

    const openDeleteConfirm = () => {
        setIsOpen(false);
        setDeleteError(null);
        setDeleteConfirmText('');
        setShowDeleteConfirm(true);
    };

    const handleDeleteAccount = async () => {
        if (!canDelete) return;
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await api.delete('/delete_account'); // add your router prefix if it has one
            try { await signOut(); } catch { /* auth user is already gone */ }
            reset();
            setShowDeleteConfirm(false);
            navigate('/');
        } catch (error) {
            console.error('Error deleting account:', error);
            setDeleteError('Could not delete account. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    // Keep the modal mounted even while `user` briefly becomes null mid-deletion
    if (!user && !showDeleteConfirm) return null;

    // Safely extract initials
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();

    // Convert to uppercase to prevent case-sensitivity bugs ("active" vs "ACTIVE")
    const isPro = userInfo?.subscription_status?.toUpperCase() === "ACTIVE";
    const plan = isPro ? "Pro" : "Free";

    // Safely parse Firestore Date (handles live Timestamp, string, AND Zustand-serialized object)
    const parseExpiryDate = (paidUntil: any): Date | null => {
        if (!paidUntil) return null;
        // 1. Native Firestore Timestamp
        if (typeof paidUntil.toDate === 'function') return paidUntil.toDate();
        // 2. Serialized Firestore Timestamp from Zustand localStorage ({ seconds, nanoseconds })
        if (paidUntil.seconds) return new Date(paidUntil.seconds * 1000);
        // 3. Fallback for ISO strings or numbers
        const parsedDate = new Date(paidUntil);
        if (!isNaN(parsedDate.getTime())) return parsedDate;

        return null;
    };

    const parsedDate = parseExpiryDate(userInfo?.paid_until);

    const getRemainingDays = (expiryDate: Date | null) => {
        if (!expiryDate) return 0;
        const now = new Date();
        const diffTime = expiryDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    };

    const daysLeft = getRemainingDays(parsedDate);

    // Format expiry date for display
    const formattedExpiryDate = parsedDate
        ? parsedDate.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
        : 'N/A';

    return (
        <div className="relative w-full text-left" ref={dropdownRef}>

            {/* Popover (pops UP) */}
            {isOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-full min-w-[260px] lg:w-[300px] bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 z-[100] p-1.5 animate-in fade-in slide-in-from-bottom-1 duration-150">

                    {/* Account summary (muted, like the email line in Claude) */}
                    <div className="px-3 pt-2 pb-2.5">
                        <div className="text-sm lg:text-[13px] font-medium text-gray-900 dark:text-white truncate">
                            {userInfo?.first_name} {userInfo?.last_name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs lg:text-[11px] text-gray-500 dark:text-gray-400">{plan} plan</span>
                            {isPro && (
                                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                                    daysLeft <= 7
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                    : 'bg-black/[0.06] text-black dark:bg-white/10 dark:text-white'
                                }`}>
                                    <Clock size={10} />
                                    {daysLeft}d left
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="h-px bg-black/5 dark:bg-white/10 mx-1" />

                    {/* Details */}
                    <div className="py-1.5 space-y-0.5">
                        <div className="flex items-center justify-start gap-3 lg:gap-2.5 px-3 py-1.5 lg:py-1 text-left">
                            <Phone size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                            <div className="min-w-0">
                                <div className="text-[18px] lg:text-[13px] leading-none text-gray-500 dark:text-gray-400">Phone</div>
                                <div className="text-[13px] lg:text-[12px] text-gray-800 dark:text-gray-200 truncate mt-1">{userInfo?.phone_number || 'N/A'}</div>
                            </div>
                        </div>

                        {/* Education (editable) */}
                        <ToggleRow
                            icon={GraduationCap}
                            label="Education"
                            options={EDUCATION_OPTIONS}
                            value={currentEducation}
                            disabled={isSavingProfile}
                            onChange={(v) => updateProfile({ level_of_education: v })}
                        />

                        {/* Role (editable) */}
                        <ToggleRow
                            icon={UserCog}
                            label="Role"
                            options={ROLE_OPTIONS}
                            value={currentRole}
                            disabled={isSavingProfile}
                            onChange={(v) => updateProfile({ role: v })}
                        />

                        {profileError && (
                            <p className="px-3 py-1 text-xs lg:text-[11px] text-red-600 dark:text-red-400">{profileError}</p>
                        )}

                        {/* Subscription expiry (only if active) */}
                        {isPro && (
                            <div className="flex items-center justify-start gap-3 lg:gap-2.5 px-3 py-1.5 lg:py-1 text-left">
                                <Calendar size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                                <div className="min-w-0">
                                    <div className="text-[18px] lg:text-[13px] leading-none text-gray-500 dark:text-gray-400">Active until</div>
                                    <div className="text-[13px] lg:text-[12px] text-gray-800 dark:text-gray-200 truncate mt-1">{formattedExpiryDate}</div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-px bg-black/5 dark:bg-white/10 mx-1" />

                    {/* Actions */}
                    <div className="pt-1.5 space-y-0.5">
                        <button
                            onClick={() => { setIsOpen(false); navigate('/subscription'); }}
                            className={menuRow}
                        >
                            {isPro
                                ? <Sparkles size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-black dark:text-white shrink-0" />
                                : <Rocket size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-black dark:text-white shrink-0" />}
                            <span className="text-[18px] lg:text-[13px] leading-none text-gray-500 dark:text-gray-400">{isPro ? 'Extend subscription' : 'Upgrade to Pro'}</span>
                        </button>

                        <button
                            onClick={handleLogOut}
                            className={menuRow}
                        >
                            <LogOut size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-gray-500 dark:text-gray-400 shrink-0" />
                            <span className='text-[18px] lg:text-[13px] leading-none text-gray-500 dark:text-gray-400'>Log out</span>
                        </button>

                        {/* Delete account (always last) */}
                        <button
                            onClick={openDeleteConfirm}
                            className="flex items-center justify-start gap-3 lg:gap-2.5 w-full h-9 lg:h-8 px-3 rounded-lg text-sm text-left hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                            <Trash2 size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                            <span className="text-[18px] lg:text-[13px] leading-none text-red-600 dark:text-red-400">Delete account</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Trigger: account card (like Claude's bottom-left user card) */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-start gap-3 lg:gap-2.5 p-2 lg:p-1.5 rounded-xl text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 dark:focus-visible:ring-white/40 ${
                    isOpen
                    ? 'bg-black/[0.06] dark:bg-white/10'
                    : 'hover:bg-black/[0.04] dark:hover:bg-white/5'
                }`}
                aria-expanded={isOpen}
                aria-haspopup="menu"
            >
                <div className="w-9 h-9 lg:w-8 lg:h-8 rounded-full bg-black dark:bg-white flex items-center justify-center shrink-0 font-semibold text-white dark:text-black text-xs lg:text-[11px] tracking-wide">
                    {initials || '??'}
                </div>

                <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm lg:text-[13px] font-medium text-gray-900 dark:text-white truncate leading-tight">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </div>
                    <div className="text-xs lg:text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {plan} plan
                        {isPro && daysLeft > 0 && <span> · {daysLeft}d left</span>}
                    </div>
                </div>

                <ChevronsUpDown size={16} className="lg:w-3.5 lg:h-3.5 text-gray-400 shrink-0" />
            </button>

            {/* --- DELETE ACCOUNT CONFIRMATION MODAL (portaled so the sidebar can't clip it) --- */}
            {showDeleteConfirm && createPortal(
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 animate-in fade-in duration-200"
                    onClick={() => { if (!isDeleting) setShowDeleteConfirm(false); }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-account-title"
                        className="bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-xl shadow-xl w-full max-w-[300px] p-4 animate-in zoom-in-95 duration-200 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 id="delete-account-title" className="text-[15px] font-semibold text-gray-900 dark:text-white">
                            Delete account?
                        </h3>
                        <p className="mt-1 text-[13px] leading-snug text-gray-600 dark:text-gray-400">
                            This permanently deletes your profile, chat history and subscription data. This can't be undone.
                        </p>

                        <input
                            type="text"
                            value={deleteConfirmText}
                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                            disabled={isDeleting}
                            autoFocus
                            autoCapitalize="characters"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            aria-label="Type DELETE to confirm"
                            placeholder="Type DELETE to confirm"
                            className="mt-3 w-full h-9 px-2.5 rounded-lg text-base lg:text-[13px] bg-white dark:bg-[#09090b] text-gray-900 dark:text-white border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-red-500/40 disabled:opacity-50"
                        />

                        {deleteError && (
                            <p className="mt-2 text-xs text-red-600 dark:text-red-400">{deleteError}</p>
                        )}

                        <div className="flex justify-end gap-2 mt-3">
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setShowDeleteConfirm(false)}
                                className="h-8 px-3 text-[13px] font-medium text-gray-700 dark:text-gray-300 border border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={isDeleting || !canDelete}
                                onClick={handleDeleteAccount}
                                className="flex items-center justify-center gap-1.5 h-8 px-3 min-w-[80px] text-[13px] font-medium text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        Deleting
                                    </>
                                ) : (
                                    'Delete'
                                )}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default Profile;
