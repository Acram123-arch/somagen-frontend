import { useState } from 'react';
import {
    Check,
    FileText,
    Calendar,
    CreditCard,
    Smartphone,
    Hash,
    Clock,
    Star,
    ArrowRight,
    Download,
    Headphones,
    Loader2,
    AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { paymentStore } from '../../components/state';
import api from '../../services/api';
import {
    PaymentHeader,
    DetailRow,
    formatAmount,
    formatDate,
    maskAccount,
    BRAND_NAME,
    COMPANY_NAME,
    SUPPORT_EMAIL,
    type PaymentResultProps,
} from './paymentHelpers';

// Keeps values from breaking the markdown receipt (table pipes, raw HTML, line breaks)
const safe = (value?: string | null): string =>
    value ? String(value).replace(/[|`<>\r\n]/g, ' ').trim() || 'N/A' : 'N/A';

const PaymentSuccessful = ({ transactionId, status, date, method, account, amount }: PaymentResultProps) => {
    const navigate = useNavigate();
    const { frequencyDetail } = paymentStore();

    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState<string | null>(null);

    // frequencyDetail lives in memory only, so it can be empty after a page refresh
    const planName = frequencyDetail ? `${frequencyDetail} Premium` : 'Premium';
    const maskedAccount = maskAccount(account);
    const displayStatus = (status || 'COMPLETED').toUpperCase();
    const supportHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
        `Receipt help${transactionId ? ` - ${transactionId}` : ''}`
    )}`;

    const handleDownloadReceipt = async () => {
        setIsDownloading(true);
        setDownloadError(null);

        const markdownPayload = `
# 🧾 Transaction Receipt

**${COMPANY_NAME}**  
Kyengera, Central Region, Uganda  
${SUPPORT_EMAIL}  

---

### 📌 Transaction Summary

| Field | Details |
| :--- | :--- |
| **Transaction Ref** | \`${safe(transactionId)}\` |
| **Date** | ${safe(formatDate(date))} |
| **Payment Method** | ${safe(method)} |
| **Account** | \`${safe(maskedAccount)}\` |
| **Status** | ✔ ${safe(displayStatus)} |

---

### 💰 Payment Details

| Item | Amount |
| :--- | :--- |
| Subscription Plan | ${safe(planName)} |
| Tax | UGX 0 |
| **Total Paid** | **UGX ${formatAmount(amount)}** |

---

*Thank you for your business! Please keep this receipt for your records.*
`;

        try {
            const response = await api.post(`/generate-docx?doc_type=receipt`, markdownPayload, {
                headers: { 'Content-Type': 'text/plain' },
                responseType: 'blob', // CRITICAL for Axios file downloads
            });

            if (!response || !response.data) throw new Error('Failed to generate document');

            const blob = new Blob([response.data], {
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            });

            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${BRAND_NAME}-Receipt-${transactionId || 'TXN'}.docx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Error downloading receipt:', error);
            setDownloadError('Could not download your receipt. Please try again.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col relative">

            {/* Background Ambient Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[400px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none"></div>

            <PaymentHeader tone="success" onBack={() => navigate('/')} />

            {/* Main Content */}
            <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-10 md:py-16 flex flex-col items-center relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* Success Animated Graphic */}
                <div className="relative flex justify-center items-center w-32 h-32 mb-8">
                    <div className="absolute inset-0 bg-emerald-400/30 dark:bg-emerald-500/20 rounded-full animate-ping opacity-75"></div>
                    <div className="absolute -inset-4 bg-emerald-200/50 dark:bg-emerald-500/10 rounded-full animate-pulse blur-xl"></div>

                    <div className="w-24 h-24 bg-gradient-to-tr from-emerald-400 to-emerald-500 dark:from-emerald-500 dark:to-emerald-600 border-[6px] border-white dark:border-[#09090b] rounded-full flex justify-center items-center z-10 relative shadow-2xl shadow-emerald-500/30 transform transition-transform hover:scale-105">
                        <Check className="w-12 h-12 text-white" strokeWidth={4} />
                    </div>
                </div>

                {/* Headings */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
                        Payment Successful!
                    </h2>
                    <p className="text-base text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium">
                        Your transaction was processed securely. Your premium subscription is being activated and will be ready in a moment.
                    </p>
                </div>

                {/* Subscription Summary Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-3xl p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-2xl flex justify-center items-center shrink-0">
                            <FileText className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex flex-col items-start">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Subscription Tier</p>
                            <p className="font-bold text-gray-900 dark:text-white text-xl mb-0.5">{planName}</p>
                            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">{BRAND_NAME} Access</p>
                        </div>
                    </div>
                    <div className="sm:text-right pt-4 sm:pt-0 border-t border-gray-100 dark:border-white/5 sm:border-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Total Paid</p>
                        <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">UGX {formatAmount(amount)}</p>
                    </div>
                </div>

                {/* Transaction Details Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-3xl p-6 sm:p-8 mb-6 shadow-sm">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <Hash className="w-4 h-4 text-violet-500" />
                        Transaction Receipt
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

                        <DetailRow icon={<FileText className="w-4 h-4" />} label="Reference ID">
                            {transactionId ? (
                                <span className="font-mono uppercase break-all bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                                    {transactionId}
                                </span>
                            ) : (
                                'Not available'
                            )}
                        </DetailRow>

                        <DetailRow icon={<Clock className="w-4 h-4" />} label="Status" last>
                            <span className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5">
                                <Check className="w-3 h-3" strokeWidth={3} />
                                {displayStatus}
                            </span>
                        </DetailRow>
                    </div>
                </div>

                {/* Thank You Note */}
                <div className="w-full bg-violet-50 dark:bg-violet-500/5 border border-violet-100 dark:border-violet-500/10 rounded-2xl p-5 mb-10 flex flex-col sm:flex-row gap-4 sm:items-center">
                    <div className="w-12 h-12 bg-white dark:bg-white/10 border border-violet-200 dark:border-white/5 rounded-full flex justify-center items-center shrink-0 shadow-sm">
                        <Star className="w-6 h-6 text-violet-600 dark:text-violet-400 fill-violet-600 dark:fill-violet-400/20" />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-lg mb-1">You're all set!</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                            Welcome to the premium experience on {BRAND_NAME}. You can download your receipt below and keep it for your records.
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full flex flex-col sm:flex-row gap-4 mb-4">
                    <button
                        onClick={() => navigate('/')}
                        className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl py-4 px-6 flex justify-center items-center gap-2 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
                    >
                        Start Exploring
                        <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                        onClick={handleDownloadReceipt}
                        disabled={isDownloading}
                        className="flex-1 bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 font-bold rounded-2xl py-4 px-6 border-2 border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 hover:border-gray-300 dark:hover:border-white/20 flex justify-center items-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isDownloading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Download className="w-5 h-5" />
                                Download Receipt
                            </>
                        )}
                    </button>
                </div>

                {downloadError && (
                    <div className="w-full mb-4 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex items-center justify-center gap-2 animate-in fade-in duration-200">
                        <AlertCircle size={18} className="text-red-600 dark:text-red-400 shrink-0" />
                        <p className="text-red-600 dark:text-red-400 text-sm font-medium">{downloadError}</p>
                    </div>
                )}

                {/* Footer Support Link */}
                <div className="mt-4 flex justify-center items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                    <Headphones className="w-4 h-4" />
                    <span>
                        Need help with your invoice?{' '}
                        <a href={supportHref} className="text-violet-600 dark:text-violet-400 font-bold hover:underline">
                            Contact Support
                        </a>
                    </span>
                </div>
            </main>
        </div>
    );
};

export default PaymentSuccessful;
