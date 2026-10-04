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

            {/* Background Ambient Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[400px] bg-red-500/10 dark:bg-red-500/5 blur-[120px] rounded-full pointer-events-none"></div>

            <PaymentHeader tone="failed" onBack={() => navigate('/')} />

            {/* Main Content */}
            <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-10 md:py-16 flex flex-col items-center relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* Failed Graphic */}
                <div className="relative flex justify-center items-center w-32 h-32 mb-6">
                    <div className="absolute top-2 right-6 w-2 h-2 bg-[#f87171] rounded-sm transform rotate-45"></div>
                    <div className="absolute top-8 left-2 w-1.5 h-1.5 bg-[#ef4444] rounded-full"></div>
                    <div className="absolute top-2 -left-2 w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-sm transform rotate-12"></div>
                    <div className="absolute bottom-6 -right-2 w-2 h-2 bg-[#fca5a5] rounded-full"></div>
                    <div className="absolute bottom-4 left-6 w-2 h-2 bg-[#ef4444] rounded-sm transform rotate-45"></div>
                    <div className="absolute top-12 right-2 w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></div>

                    <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#f87171] flex justify-center items-center relative z-10 p-1">
                        <div className="w-full h-full bg-[#ffe4e6] dark:bg-red-500/15 rounded-full flex justify-center items-center">
                            <X className="w-10 h-10 text-[#ef4444]" strokeWidth={3} />
                        </div>
                    </div>
                </div>

                {/* Headings */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
                        Payment Failed
                    </h2>
                    <p className="text-base text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium leading-relaxed">
                        We couldn't complete your payment. If any money left your account, contact support and quote the reference below.
                    </p>
                </div>

                {/* Subscription Summary Card */}
                <div className="w-full bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10 rounded-3xl p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-red-100 dark:bg-red-500/10 rounded-2xl flex justify-center items-center shrink-0">
                            <CalendarDays className="w-7 h-7 text-[#ef4444]" />
                        </div>
                        <div className="flex flex-col items-start">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Subscription</p>
                            <p className="font-bold text-gray-900 dark:text-white text-xl mb-0.5">{planName}</p>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">AI Tutor Premium</p>
                        </div>
                    </div>
                    <div className="sm:text-right pt-4 sm:pt-0 border-t border-red-100 dark:border-white/5 sm:border-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Amount</p>
                        <p className="text-2xl font-extrabold text-[#ef4444] tracking-tight">UGX {formatAmount(amount)}</p>
                    </div>
                </div>

                {/* Transaction Details Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-3xl p-6 sm:p-8 mb-6 shadow-sm">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <Hash className="w-4 h-4 text-red-500" />
                        Transaction Details
                    </h3>

                    <div className="flex flex-col space-y-2">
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
                                <span className="font-mono uppercase break-all bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                                    {transactionId}
                                </span>
                            ) : (
                                'Not available'
                            )}
                        </DetailRow>

                        <DetailRow icon={<AlertCircle className="w-4 h-4" />} label="Status" last>
                            <span className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 px-3 py-1 rounded-full font-bold text-xs uppercase tracking-wider inline-block">
                                {status || 'FAILED'}
                            </span>
                        </DetailRow>
                    </div>
                </div>

                {/* Why did this happen */}
                <div className="w-full bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10 rounded-2xl p-5 sm:p-6 mb-8 flex gap-4 items-start">
                    <AlertCircle className="w-6 h-6 text-[#ef4444] shrink-0 mt-0.5" />
                    <div className="flex flex-col items-start">
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">Why did this happen?</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1 mb-3 text-left">
                            <li>Insufficient balance in your account.</li>
                            <li>The transaction was cancelled or timed out.</li>
                            <li>Network issue or service temporarily unavailable.</li>
                        </ul>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            Please try again or use a different payment method.
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <button
                    onClick={() => navigate('/subscription')}
                    className="relative w-full bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl py-4 px-6 mb-4 flex justify-center items-center gap-2 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
                >
                    <RefreshCw className="w-5 h-5" />
                    <span>Try Again</span>
                    <ArrowRight className="w-5 h-5 absolute right-5" />
                </button>

                <button
                    onClick={() => navigate('/subscription')}
                    className="w-full bg-white dark:bg-transparent text-violet-700 dark:text-violet-300 font-bold rounded-2xl py-4 px-6 border-2 border-violet-200 dark:border-white/10 flex justify-center items-center gap-2 hover:bg-violet-50 dark:hover:bg-white/5 transition-all active:scale-[0.98]"
                >
                    <CreditCard className="w-5 h-5" />
                    Choose Another Payment Method
                </button>

                {/* Footer Support Link */}
                <div className="mt-8 flex justify-center items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                    <Headphones className="w-4 h-4" />
                    <span>
                        Need help?{' '}
                        <a href={supportHref} className="text-violet-600 dark:text-violet-400 font-bold hover:underline">
                            Contact support
                        </a>
                    </span>
                </div>
            </main>
        </div>
    );
};

export default PaymentFailed;
