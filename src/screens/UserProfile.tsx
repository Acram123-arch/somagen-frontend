import {
    GraduationCap,
    LogOut,
    Phone,
    Rocket,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Calendar,
    Clock,
    Sparkles,
    Trash2,
    UserCog
} from 'lucide-react';
import { useAuthStore, useChatStore } from '../components/state';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import api from '../services/api'; // adjust to wherever your axios file lives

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
}: {
    options: Option<T>[];
    value?: T | null;
    onChange: (v: T) => void;
    disabled?: boolean;
}) => {
    const idx = options.findIndex((o) => o.value === value);
    return (
        <div className={`relative flex p-[3px] rounded-lg bg-black/[0.06] dark:bg-white/10 ${disabled ? 'opacity-60' : ''}`}>
            {idx >= 0 && (
                <div
                    className="absolute top-[3px] bottom-[3px] left-[3px] rounded-md bg-white dark:bg-[#3f3f46] shadow-sm transition-transform duration-200 ease-out"
                    style={{
                        width: `calc((100% - 6px) / ${options.length})`,
                        transform: `translateX(${idx * 100}%)`,
                    }}
                />
            )}
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    disabled={disabled}
                    onClick={() => o.value !== value && onChange(o.value)}
                    className={`relative z-10 flex-1 py-1 text-[13px] font-medium rounded-md transition-colors focus:outline-none ${
                        o.value === value
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
};

// One row of the details card
const DetailRow = ({
    icon: Icon,
    label,
    value,
    valueClass = 'text-gray-900 dark:text-white',
    trailing,
    last = false,
}: {
    icon: ElementType;
    label: string;
    value: string;
    valueClass?: string;
    trailing?: ReactNode;
    last?: boolean;
}) => (
    <div className={`flex items-center gap-2.5 px-3.5 py-2.5 text-left ${last ? '' : 'border-b border-black/5 dark:border-white/10'}`}>
        <Icon size={16} strokeWidth={1.75} className="text-gray-500 dark:text-gray-400 shrink-0" />
        <div className="flex-1 min-w-0">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">{label}</p>
            <p className={`text-sm font-medium truncate mt-0.5 ${valueClass}`}>{value}</p>
        </div>
        {trailing}
    </div>
);

// One row of the details card with a sliding toggle
// Icon on the left; label with the toggle directly below it, left-aligned to the label text
const ToggleRow = <T extends string>({
    icon: Icon,
    label,
    options,
    value,
    onChange,
    disabled,
    last = false,
}: {
    icon: ElementType;
    label: string;
    options: Option<T>[];
    value?: T | null;
    onChange: (v: T) => void;
    disabled?: boolean;
    last?: boolean;
}) => (
    <div className={`flex items-start gap-2.5 px-3.5 py-2.5 text-left ${last ? '' : 'border-b border-black/5 dark:border-white/10'}`}>
        <Icon size={16} strokeWidth={1.75} className="text-gray-500 dark:text-gray-400 shrink-0" />
        <div className="flex-1 min-w-0">
            <p className="text-[11px] leading-4 text-gray-500 dark:text-gray-400 mb-1.5">{label}</p>
            <SlidingToggle options={options} value={value} onChange={onChange} disabled={disabled} />
        </div>
    </div>
);

// One tappable row of the user actions card
const ActionRow = ({
    icon: Icon,
    label,
    onClick,
    iconClass = 'text-gray-500 dark:text-gray-400',
    labelClass = 'text-gray-900 dark:text-white',
    hoverClass = 'hover:bg-black/[0.03] dark:hover:bg-white/10',
    showChevron = true,
    last = false,
}: {
    icon: ElementType;
    label: string;
    onClick: () => void;
    iconClass?: string;
    labelClass?: string;
    hoverClass?: string;
    showChevron?: boolean;
    last?: boolean;
}) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors focus:outline-none ${hoverClass} ${last ? '' : 'border-b border-black/5 dark:border-white/10'}`}
    >
        <Icon size={16} strokeWidth={1.75} className={`shrink-0 ${iconClass}`} />
        <span className={`flex-1 min-w-0 text-sm font-medium truncate ${labelClass}`}>{label}</span>
        {showChevron && <ChevronRight size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />}
    </button>
);

const UserProfile = () => {
    const navigate = useNavigate();
    const { signOut, userInfo, fetchUser } = useAuthStore();
    const reset = useChatStore((state) => state.reset);

    // Logout UI States
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // Delete account UI States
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

    const currentEducation = eduOverride ?? userInfo?.level_of_education ?? null;
    const currentRole = roleOverride ?? (userInfo as any)?.role ?? 'STUDENT';

    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => { unsubscribe() };
    }, [fetchUser]);

    // Redirect to desktop layout if resized
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                navigate("/");
            }
        }
        handleResize(); // Check on mount
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [navigate]);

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
        setIsLoggingOut(true);
        try {
            await signOut();
            reset();
            setShowLogoutConfirm(false);
            navigate("/");
        } catch (error) {
            console.error("Error logging out:", error);
        } finally {
            setIsLoggingOut(false);
        }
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

    // Safely extract initials to prevent crashes on load
    const initials = `${userInfo?.first_name?.[0] || ''}${userInfo?.last_name?.[0] || ''}`.toUpperCase();

    // Subscription Logic
    const isPro = userInfo?.subscription_status?.toUpperCase() === "ACTIVE";
    const plan = isPro ? "Pro plan" : "Free plan";

    // Safely parse Firestore Date
    const parseExpiryDate = (paidUntil: any): Date | null => {
        if (!paidUntil) return null;
        if (typeof paidUntil.toDate === 'function') return paidUntil.toDate();
        if (paidUntil.seconds) return new Date(paidUntil.seconds * 1000);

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
        <div className="flex flex-col h-full w-full bg-[#FAF9F5] dark:bg-[#09090b] md:hidden overflow-y-auto relative text-left">

            {/* Header (flat, back button + title on the left) */}
            <div className="sticky top-0 z-20 flex items-center gap-1 px-3 h-12 shrink-0 bg-[#FAF9F5] dark:bg-[#09090b]">
                <button
                    onClick={() => { navigate(-1) }}
                    aria-label="Go back"
                    className="p-1.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus:outline-none"
                >
                    <ChevronLeft size={20} />
                </button>
                <span className="font-semibold text-gray-900 dark:text-white text-base ml-1">Profile</span>
            </div>

            <div className="px-4 pb-8 space-y-5 animate-in fade-in duration-300">

                {/* Avatar & basic info */}
                <div className="flex flex-col items-center pt-1">
                    <div className="w-16 h-16 rounded-full bg-black dark:bg-white flex items-center justify-center mb-3">
                        <span className="font-semibold text-white dark:text-black text-xl tracking-wide">{initials || '??'}</span>
                    </div>

                    <h2 className="text-2xl font-normal text-gray-900 dark:text-white tracking-tight">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </h2>

                    <span className={`mt-2 inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        isPro
                            ? 'bg-black text-white dark:bg-white dark:text-black'
                            : 'bg-black/[0.06] text-gray-700 dark:bg-white/10 dark:text-gray-300'
                    }`}>
                        {plan}
                    </span>
                </div>

                {/* Account details */}
                <div className="space-y-1.5">
                    <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">
                        Account Details
                    </h3>

                    <div className="bg-white dark:bg-[#18181b] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden">
                        <DetailRow
                            icon={Phone}
                            label="Phone number"
                            value={userInfo?.phone_number || 'Not provided'}
                        />

                        <ToggleRow
                            icon={GraduationCap}
                            label="Level of education"
                            options={EDUCATION_OPTIONS}
                            value={currentEducation}
                            disabled={isSavingProfile}
                            onChange={(v) => updateProfile({ level_of_education: v })}
                        />

                        <ToggleRow
                            icon={UserCog}
                            label="Role"
                            options={ROLE_OPTIONS}
                            value={currentRole}
                            disabled={isSavingProfile}
                            last={!isPro}
                            onChange={(v) => updateProfile({ role: v })}
                        />

                        {/* Subscription expiry (only if active) */}
                        {isPro && (
                            <DetailRow
                                icon={Calendar}
                                label="Active until"
                                value={formattedExpiryDate}
                                last
                                trailing={
                                    <span className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                                        daysLeft <= 7
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                        : 'bg-black/[0.06] text-black dark:bg-white/10 dark:text-white'
                                    }`}>
                                        <Clock size={10} />
                                        {daysLeft}d left
                                    </span>
                                }
                            />
                        )}
                    </div>

                    {profileError && (
                        <p className="px-1 text-xs text-red-600 dark:text-red-400">{profileError}</p>
                    )}
                </div>

                {/* User actions */}
                <div className="space-y-1.5">
                    <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">
                        User Actions
                    </h3>

                    <div className="bg-white dark:bg-[#18181b] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden">
                        <ActionRow
                            icon={isPro ? Sparkles : Rocket}
                            label={isPro ? 'Extend subscription' : 'Upgrade to Pro'}
                            iconClass="text-black dark:text-white"
                            onClick={() => navigate('/subscription')}
                        />

                        <ActionRow
                            icon={LogOut}
                            label="Log out"
                            onClick={() => setShowLogoutConfirm(true)}
                        />

                        {/* Delete account (always last) */}
                        <ActionRow
                            icon={Trash2}
                            label="Delete account"
                            iconClass="text-red-600 dark:text-red-400"
                            labelClass="text-red-600 dark:text-red-400"
                            hoverClass="hover:bg-red-50 dark:hover:bg-red-500/10"
                            showChevron={false}
                            last
                            onClick={() => { setDeleteError(null); setDeleteConfirmText(''); setShowDeleteConfirm(true); }}
                        />
                    </div>
                </div>

            </div>

            {/* --- LOGOUT CONFIRMATION MODAL --- */}
            {showLogoutConfirm && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 animate-in fade-in duration-200"
                    onClick={() => { if (!isLoggingOut) setShowLogoutConfirm(false); }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-title"
                        className="bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-xl shadow-xl w-full max-w-[300px] p-4 animate-in zoom-in-95 duration-200 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 id="logout-title" className="text-[15px] font-semibold text-gray-900 dark:text-white">Log out?</h3>
                        <p className="mt-1 text-[13px] leading-snug text-gray-600 dark:text-gray-400">
                            You'll need to sign in again to access your chats.
                        </p>

                        <div className="flex items-center justify-end gap-2 mt-3">
                            <button
                                type="button"
                                disabled={isLoggingOut}
                                onClick={() => setShowLogoutConfirm(false)}
                                className="h-8 px-3 text-[13px] font-medium text-gray-700 dark:text-gray-300 border border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={isLoggingOut}
                                onClick={handleLogOut}
                                className="flex items-center justify-center gap-1.5 h-8 px-3 min-w-[80px] text-[13px] font-medium text-white bg-red-600 hover:bg-red-700 active:scale-95 rounded-lg transition-all disabled:opacity-50"
                            >
                                {isLoggingOut ? (
                                    <>
                                        <Loader2 size={14} className="animate-spin" />
                                        Logging out
                                    </>
                                ) : (
                                    'Log out'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- DELETE ACCOUNT CONFIRMATION MODAL --- */}
            {showDeleteConfirm && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 animate-in fade-in duration-200"
                    onClick={() => { if (!isDeleting) setShowDeleteConfirm(false); }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-account-title"
                        className="bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 rounded-xl shadow-xl w-full max-w-[300px] p-4 animate-in zoom-in-95 duration-200 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 id="delete-account-title" className="text-[15px] font-semibold text-gray-900 dark:text-white">Delete account?</h3>
                        <p className="mt-1 text-[13px] leading-snug text-gray-600 dark:text-gray-400">
                            This permanently deletes your profile, chat history and subscription data. This can't be undone.
                        </p>

                        <input
                            type="text"
                            value={deleteConfirmText}
                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                            disabled={isDeleting}
                            autoCapitalize="characters"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            aria-label="Type DELETE to confirm"
                            placeholder="Type DELETE to confirm"
                            className="mt-3 w-full h-9 px-2.5 rounded-lg text-base bg-white dark:bg-[#09090b] text-gray-900 dark:text-white border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-red-500/40 disabled:opacity-50"
                        />

                        {deleteError && (
                            <p className="mt-2 text-xs text-red-600 dark:text-red-400">{deleteError}</p>
                        )}

                        <div className="flex items-center justify-end gap-2 mt-3">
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
                </div>
            )}
        </div>
    );
};

export default UserProfile;
