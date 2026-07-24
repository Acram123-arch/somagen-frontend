import { useState } from 'react';
import { 
    ArrowLeft, 
    ShieldCheck, 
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
    CircleDot,
    Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { paymentStore } from '../../components/state';
import api from '../../services/api';

interface PaymentSuccessfulProps {
    transactionId?: string | null;
    status?: string | null;
    date?: string | null;
    method?: string | null;
    account?: string | null;
    amount?: string | null;
}

const PaymentSuccessful = ({ transactionId, status, date, method, account, amount }: PaymentSuccessfulProps) => {
    const navigate = useNavigate();
    const { frequencyDetail } = paymentStore();
    
    // Modern UX: Track downloading state
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownloadReceipt = async () => {
        setIsDownloading(true);

        const markdownPayload = `
# 🧾 Transaction Receipt

**Singularity Ltd.**  
Kyengera, Central Region, Uganda  
support@singularity.com  

---

### 📌 Transaction Summary

| Field | Details |
| :--- | :--- |
| **Transaction Ref** | \`${transactionId || 'N/A'}\` |
| **Date** | ${date || 'N/A'} |
| **Payment Method** | ${method || 'N/A'} |
| **Account** | \`${account || 'N/A'}\` |
| **Status** | <span style="color: #16a34a; font-weight: bold; background-color: #dcfce7;"> ✔ ${status || 'COMPLETED'} </span> |

---

### 💰 Payment Details

| Item | Amount |
| :--- | :--- |
| Subscription Plan | ${frequencyDetail} Premium |
| Tax | UGX 0 |
| **Total Paid** | **UGX ${amount ? Number(amount).toLocaleString() : '0'}** |

---

*Thank you for your business! Please keep this receipt for your records.*
`;

        try {
            const response = await api.post(`/generate-docx?doc_type=receipt`, markdownPayload, {
                headers: {
                    'Content-Type': 'text/plain',
                },
                responseType: 'blob' // CRITICAL for Axios file downloads
            });

            if (!response || !response.data) throw new Error('Failed to generate document');

            // Force the response data into a strict Word Document Blob
            const blob = new Blob([response.data], { 
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
            });

            // Convert the Blob to a URL and trigger the download
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            
            // Name the file dynamically based on the transaction ID
            link.download = `Singularity-Receipt-${transactionId || 'TXN'}.docx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link); // Use removeChild for clean removal
            
            // Cleanup memory
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error("Error downloading receipt:", error);
            alert("Could not download receipt. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col relative">
            
            {/* Background Ambient Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[400px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none"></div>

            {/* Glassmorphic Header */}
            <header className="bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => { navigate('/') }}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-sm font-semibold text-gray-700 dark:text-gray-300 focus:outline-none"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back to home</span>
                </button>
                
                <div className="flex items-center gap-2.5">
                    <div className="bg-gradient-to-tr from-violet-600 to-blue-500 p-1.5 rounded-xl hidden xs:block">
                        <CircleDot strokeWidth={3} className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Singularity</span>
                </div>
                
                <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="hidden sm:inline">Secured</span>
                </div>
            </header>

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
                        Your transaction was processed securely. Your premium subscription is now active and ready to use.
                    </p>
                </div>

                {/* Subscription Summary Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-3xl p-6 sm:p-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-2xl flex justify-center items-center shrink-0">
                            <FileText className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className='flex flex-col items-start'>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Subscription Tier</p>
                            <p className="font-bold text-gray-900 dark:text-white text-xl mb-0.5">{frequencyDetail} Premium</p>
                            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">Singularity Access</p>
                        </div>
                    </div>
                    <div className="sm:text-right pt-4 sm:pt-0 border-t border-gray-100 dark:border-white/5 sm:border-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Total Paid</p>
                        <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">UGX {amount ? Number(amount).toLocaleString() : '0'}</p>
                    </div>
                </div>

                {/* Transaction Details Card */}
                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-3xl p-6 sm:p-8 mb-6 shadow-sm">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <Hash className="w-4 h-4 text-violet-500" />
                        Transaction Receipt
                    </h3>
                    
                    <div className="flex flex-col space-y-4">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 dark:border-white/5 gap-1">
                            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                                <Calendar className="w-4 h-4" />
                                <span className="text-sm font-medium">Date & Time</span>
                            </div>
                            <div className="text-gray-900 dark:text-white font-semibold text-sm sm:text-right ml-7 sm:ml-0">
                                {date}
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 dark:border-white/5 gap-1">
                            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                                <CreditCard className="w-4 h-4" />
                                <span className="text-sm font-medium">Payment Method</span>
                            </div>
                            <div className="text-gray-900 dark:text-white font-semibold text-sm sm:text-right ml-7 sm:ml-0 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-[#ffcc00]"></div>
                                {method}
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 dark:border-white/5 gap-1">
                            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                                <Smartphone className="w-4 h-4" />
                                <span className="text-sm font-medium">Payment Account</span>
                            </div>
                            <div className="text-gray-900 dark:text-white font-semibold text-sm sm:text-right ml-7 sm:ml-0">
                                {account}
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 dark:border-white/5 gap-1">
                            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                                <FileText className="w-4 h-4" />
                                <span className="text-sm font-medium">Reference ID</span>
                            </div>
                            <div className="text-gray-900 dark:text-white font-mono font-semibold text-sm sm:text-right ml-7 sm:ml-0 uppercase bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                                {transactionId || 'TXN-PENDING'}
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-2 gap-1">
                            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm font-medium">Status</span>
                            </div>
                            <div className="ml-7 sm:ml-0">
                                <span className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 w-max">
                                    <Check className="w-3 h-3" strokeWidth={3} />
                                    {status || 'pending'}
                                </span>
                            </div>
                        </div>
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
                            Welcome to the premium experience. All pro tools have been unlocked.<br className="hidden sm:block"/>
                            A digital receipt has been sent to your registered phone number via SMS.
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full flex flex-col sm:flex-row gap-4 mb-8">
                    <button 
                        onClick={() => { navigate('/') }}
                        className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl py-4 px-6 flex justify-center items-center gap-2 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
                    >
                        Start Exploring
                        <ArrowRight className="w-5 h-5" />
                    </button>
                    
                    {/* FIXED ONCLICK HANDLER */}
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

                {/* Footer Support Link */}
                <div className="flex justify-center items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                    <Headphones className="w-4 h-4" />
                    <span>
                        Need help with your invoice? <a href="#" className="text-violet-600 dark:text-violet-400 font-bold hover:underline">Contact Support</a>
                    </span>
                </div>

            </main>
        </div>
    );
};

export default PaymentSuccessful;