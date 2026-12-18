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

            <PaymentHeader tone="success" onBack={() => navigate('/')} />

            {/* Main Content */}
            <main className="flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 py-6 md:py-8 flex flex-col items-center relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* Success graphic */}
                <div className="relative flex justify-center items-center w-20 h-20 mb-5">
                    <div className="absolute inset-0 bg-emerald-400/30 dark:bg-emerald-500/20 rounded-full animate-ping opacity-75"></div>

                    <div className="w-16 h-16 bg-emerald-500 dark:bg-emerald-600 border-4 border-white dark:border-[#09090b] rounded-full flex justify-center items-center z-10 relative shadow-lg shadow-emerald-500/30">
                        <Check className="w-8 h-8 text-white" strokeWidth={4} />
                    </div>
                </div>

                {/* Headings */}
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1.5 tracking-tight">
                        Payment Successful!
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto leading-snug">
                        Your transaction was processed securely. Your premium subscription is being activated and will be ready in a moment.
                    </p>
                </div>

                {/* Subscription Summary Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-lg flex justify-center items-center shrink-0">
                            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex flex-col items-start">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">Subscription Tier</p>
                            <p className="font-bold text-gray-900 dark:text-white text-base leading-tight">{planName}</p>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{BRAND_NAME} Access</p>
                        </div>
                    </div>
                    <div className="sm:text-right pt-3 sm:pt-0 border-t border-gray-100 dark:border-white/5 sm:border-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">Total Paid</p>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight">UGX {formatAmount(amount)}</p>
                    </div>
                </div>

                {/* Transaction Details Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-xl p-4 mb-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                        Transaction Receipt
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

                        <DetailRow icon={<FileText className="w-4 h-4" />} label="Reference ID">
                            {transactionId ? (
                                <span className="font-mono uppercase break-all bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded-md text-xs">
                                    {transactionId}
                                </span>
                            ) : (
                                'Not available'
                            )}
                        </DetailRow>

                        <DetailRow icon={<Clock className="w-4 h-4" />} label="Status" last>
                            <span className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold text-[11px] uppercase tracking-wider inline-flex items-center gap-1">
                                <Check className="w-3 h-3" strokeWidth={3} />
                                {displayStatus}
                            </span>
                        </DetailRow>
                    </div>
                </div>

                {/* Thank You Note */}
                <div className="w-full bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 rounded-xl p-3.5 mb-6 flex gap-3 items-center">
                    <div className="w-9 h-9 bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 rounded-full flex justify-center items-center shrink-0">
                        <Star className="w-4 h-4 text-black dark:text-white" />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-0.5">You're all set!</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 leading-snug">
                            Welcome to the premium experience on {BRAND_NAME}. You can download your receipt below and keep it for your records.
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full flex flex-col sm:flex-row gap-2.5 mb-3">
                    <button
                        onClick={() => navigate('/')}
                        className="flex-1 bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-semibold text-sm rounded-lg h-10 px-4 flex justify-center items-center gap-2 transition-all active:scale-[0.98]"
                    >
                        Start Exploring
                        <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                        onClick={handleDownloadReceipt}
                        disabled={isDownloading}
                        className="flex-1 bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 font-semibold text-sm rounded-lg h-10 px-4 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 flex justify-center items-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {isDownloading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Download className="w-4 h-4" />
                                Download Receipt
                            </>
                        )}
                    </button>
                </div>

                {downloadError && (
                    <div className="w-full mb-3 px-3 py-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg flex items-center justify-center gap-2 animate-in fade-in duration-200">
                        <AlertCircle size={16} className="text-red-600 dark:text-red-400 shrink-0" />
                        <p className="text-red-600 dark:text-red-400 text-[13px] font-medium">{downloadError}</p>
                    </div>
                )}

                {/* Footer Support Link */}
                <div className="mt-2 flex justify-center items-center gap-1.5 text-[13px] text-gray-500 dark:text-gray-400 font-medium">
                    <Headphones className="w-3.5 h-3.5" />
                    <span>
                        Need help with your invoice?{' '}
                        <a href={supportHref} className="text-black dark:text-white font-bold hover:underline">
                            Contact Support
                        </a>
                    </span>
                </div>
            </main>
        </div>
    );
};

export default PaymentSuccessful;
