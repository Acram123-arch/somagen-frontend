import type { ReactNode } from 'react';
import { ArrowLeft, ShieldCheck, CircleDot } from 'lucide-react';

export const BRAND_NAME = 'SomaGen';
export const COMPANY_NAME = 'Lenet Tech Labs.';
export const SUPPORT_EMAIL = 'acramkagimu@gmail.com';

export interface PaymentResultProps {
    transactionId?: string | null;
    status?: string | null;
    date?: string | null;
    method?: string | null;
    account?: string | null;
    amount?: string | null;
}

/** "15000" -> "15,000". Falls back safely on bad input instead of showing NaN. */
export const formatAmount = (amount?: string | number | null): string => {
    if (amount === null || amount === undefined || amount === '') return '0';
    const n = Number(amount);
    return Number.isFinite(n) ? n.toLocaleString() : String(amount);
};

/** Turns Pesapal's ISO-style timestamp into something readable. */
export const formatDate = (date?: string | null): string => {
    if (!date) return '—';
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return d.toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

/** Shows only the last 4 digits of a phone number. Already-masked card numbers are left alone. */
export const maskAccount = (account?: string | null): string => {
    if (!account) return '';
    if (account.includes('*')) return account;
    const digits = account.replace(/\D/g, '');
    if (digits.length <= 4) return account;
    return `•••• ${digits.slice(-4)}`;
};

export function PaymentHeader({
    onBack,
    tone,
}: {
    onBack: () => void;
    tone: 'success' | 'failed';
}) {
    // Green badge on success, neutral on failure
    const badge =
        tone === 'success'
            ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20'
            : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10';

    return (
        <header className="bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5 px-4 sm:px-6 h-12 flex items-center justify-between sticky top-0 z-50">
            <button
                onClick={onBack}
                className="flex items-center gap-1.5 px-2.5 h-8 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-[13px] font-semibold text-gray-700 dark:text-gray-300 focus:outline-none"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back to home</span>
            </button>

            <div className="flex items-center gap-2">
                {/* Brand icon keeps its original violet gradient */}
                <div className="bg-gradient-to-tr from-violet-600 to-blue-500 p-1 rounded-lg hidden sm:block">
                    <CircleDot strokeWidth={3} className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">{BRAND_NAME}</span>
            </div>

            <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg border ${badge}`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Secured</span>
            </div>
        </header>
    );
}

export function DetailRow({
    icon,
    label,
    children,
    last = false,
}: {
    icon: ReactNode;
    label: string;
    children: ReactNode;
    last?: boolean;
}) {
    return (
        <div
            className={`flex flex-col sm:flex-row sm:justify-between sm:items-center py-1.5 gap-0.5 ${
                last ? '' : 'border-b border-gray-100 dark:border-white/5'
            }`}
        >
            <div className="flex items-center gap-2.5 text-gray-500 dark:text-gray-400">
                {icon}
                <span className="text-[13px] font-medium">{label}</span>
            </div>
            <div className="text-gray-900 dark:text-white font-semibold text-[13px] sm:text-right ml-[26px] sm:ml-0">
                {children}
            </div>
        </div>
    );
}
