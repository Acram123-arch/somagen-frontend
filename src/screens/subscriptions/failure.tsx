import {
    X,
    CalendarDays,
    Calendar,
    CreditCard,
    Smartphone,
    Hash,
    AlertCircle,
    RefreshCw,
    ArrowRight,
    Headphones,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { paymentStore } from '../../components/state';
import {
    PaymentHeader,
    DetailRow,
    formatAmount,
    formatDate,
    maskAccount,
    SUPPORT_EMAIL,
    type PaymentResultProps,
} from './paymentHelpers';

const PaymentFailed = ({ transactionId, status, date, method, account, amount }: PaymentResultProps) => {
    const { frequencyDetail } = paymentStore();
    const navigate = useNavigate();

    // frequencyDetail lives in memory only, so it can be empty after a page refresh
    const planName = frequencyDetail ? `${frequencyDetail} Subscription` : 'Subscription';
    const maskedAccount = maskAccount(account);
    const supportHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
        `Payment issue${transactionId ? ` - ${transactionId}` : ''}`
    )}`;

    return (
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col relative">

            <PaymentHeader tone="failed" onBack={() => navigate('/')} />

            {/* Main Content */}
            <main className="flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 py-6 md:py-8 flex flex-col items-center relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* Failed graphic (red stays: it signals a problem) */}
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#f87171] flex justify-center items-center mb-5 p-1">
                    <div className="w-full h-full bg-[#ffe4e6] dark:bg-red-500/15 rounded-full flex justify-center items-center">
                        <X className="w-7 h-7 text-[#ef4444]" strokeWidth={3} />
                    </div>
                </div>

                {/* Headings */}
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1.5 tracking-tight">
                        Payment Failed
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto leading-snug">
                        We couldn't complete your payment. If any money left your account, contact support and quote the reference below.
                    </p>
                </div>

                {/* Subscription Summary Card */}
                <div className="w-full bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10 rounded-xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-red-100 dark:bg-red-500/10 rounded-lg flex justify-center items-center shrink-0">
                            <CalendarDays className="w-5 h-5 text-[#ef4444]" />
                        </div>
                        <div className="flex flex-col items-start">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">Subscription</p>
                            <p className="font-bold text-gray-900 dark:text-white text-base leading-tight">{planName}</p>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">AI Tutor Premium</p>
                        </div>
                    </div>
                    <div className="sm:text-right pt-3 sm:pt-0 border-t border-red-100 dark:border-white/5 sm:border-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">Amount</p>
                        <p className="text-xl font-bold text-[#ef4444] tracking-tight">UGX {formatAmount(amount)}</p>
                    </div>
                </div>

                {/* Transaction Details Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-xl p-4 mb-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                        Transaction Details
                    </h3>

                    <div className="flex flex-col">
                        <DetailRow icon={<Calendar className="w-4 h-4" />} label="Date & Time">
                            {formatDate(date)}
                        </DetailRow>

                        {method && (
                            <DetailRow icon={<CreditCard className="w-4 h-4" />} label="Payment Method">
                                {method}
                            </DetailRow>
                        )}

                        {maskedAccount && (
                            <DetailRow icon={<Smartphone className="w-4 h-4" />} label="Payment Account">
                                {maskedAccount}
                            </DetailRow>
                        )}

                        <DetailRow icon={<Hash className="w-4 h-4" />} label="Reference ID">
                            {transactionId ? (
                                <span className="font-mono uppercase break-all bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded-md text-xs">
                                    {transactionId}
                                </span>
                            ) : (
                                'Not available'
                            )}
                        </DetailRow>

                        <DetailRow icon={<AlertCircle className="w-4 h-4" />} label="Status" last>
                            <span className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 px-2.5 py-0.5 rounded-full font-bold text-[11px] uppercase tracking-wider inline-block">
                                {status || 'FAILED'}
                            </span>
                        </DetailRow>
                    </div>
                </div>

                {/* Why did this happen */}
                <div className="w-full bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10 rounded-xl p-4 mb-5 flex gap-3 items-start">
                    <AlertCircle className="w-5 h-5 text-[#ef4444] shrink-0 mt-0.5" />
                    <div className="flex flex-col items-start">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1.5">Why did this happen?</h4>
                        <ul className="list-disc list-inside text-[13px] text-gray-600 dark:text-gray-400 space-y-0.5 mb-2 text-left">
                            <li>Insufficient balance in your account.</li>
                            <li>The transaction was cancelled or timed out.</li>
                            <li>Network issue or service temporarily unavailable.</li>
                        </ul>
                        <p className="text-[13px] font-semibold text-gray-900 dark:text-white">
                            Please try again or use a different payment method.
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <button
                    onClick={() => navigate('/subscription')}
                    className="relative w-full bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-semibold text-sm rounded-lg h-10 px-4 mb-2.5 flex justify-center items-center gap-2 transition-all active:scale-[0.98]"
                >
                    <RefreshCw className="w-4 h-4" />
                    <span>Try Again</span>
                    <ArrowRight className="w-4 h-4 absolute right-4" />
                </button>

                <button
                    onClick={() => navigate('/subscription')}
                    className="w-full bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 font-semibold text-sm rounded-lg h-10 px-4 border border-gray-200 dark:border-white/10 flex justify-center items-center gap-2 hover:bg-gray-50 dark:hover:bg-white/5 transition-all active:scale-[0.98]"
                >
                    <CreditCard className="w-4 h-4" />
                    Choose Another Payment Method
                </button>

                {/* Footer Support Link */}
                <div className="mt-5 flex justify-center items-center gap-1.5 text-[13px] text-gray-500 dark:text-gray-400 font-medium">
                    <Headphones className="w-3.5 h-3.5" />
                    <span>
                        Need help?{' '}
                        <a href={supportHref} className="text-black dark:text-white font-bold hover:underline">
                            Contact support
                        </a>
                    </span>
                </div>
            </main>
        </div>
    );
};

export default PaymentFailed;
