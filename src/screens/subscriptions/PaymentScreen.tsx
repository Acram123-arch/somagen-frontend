import { useState } from 'react';
import { 
    ChevronLeft, 
    ShieldCheck, 
    Lock, 
    ChevronRight, 
    Check,
    CircleDot,
    Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { paymentStore } from "../../components/state";
import api from '../../services/api';

// Same serif as the rest of the app's headlines; Georgia bold for the wordmark
//const HEADLINE_FONT = '"Times New Roman", Times, serif';
//const WORDMARK_FONT = 'Georgia, "Times New Roman", serif';

// One line of the order summary
const SummaryRow = ({ label, value }: { label: string; value: string }) => (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-black/5 dark:border-white/10 last:border-b-0">
        <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
        <span className="text-sm font-medium text-gray-900 dark:text-white text-right">{value}</span>
    </div>
);

const PaymentPage = () => {
    const navigate = useNavigate();
    const { amount, frequencyDetail, duration, frequency } = paymentStore();
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePesapalPayment = async () => {
        if (isProcessing) return;
        setIsProcessing(true);
        setError(null);

        try {
            const paymentData = {
                amount: amount,
                frequency: frequency,
                phone_number:"",
                description: `${frequencyDetail} Plan Subscription`,
            };

            // Call the payment initiation API endpoint
            const response = await api.post('/product/payment/initiate', paymentData, {
                headers: { "Content-Type": "application/json" }
            });

            // Redirect to Pesapal secure checkout page.
            // On success we leave isProcessing on so the spinner stays until the page changes
            // (before, the button re-enabled right before the redirect).
            if (response.data && response.data.redirect_url) {
                window.location.href = response.data.redirect_url;
                return;
            }

            console.error("Invalid response from server:", response.data);
            setError("We couldn't open the payment page. Please try again.");
            setIsProcessing(false);
        } catch (err) {
            console.error("Failed to Initiate Payment:", err);
            setError("Something went wrong starting your payment. Please try again.");
            setIsProcessing(false);
        }
    };

    return (
        <div className="overflow-x-hidden min-h-screen bg-[#FAF9F5] dark:bg-[#09090b] text-gray-900 dark:text-gray-100 flex flex-col text-left">

            {/* Header (flat, thin border) */}
            <header className="bg-[#FAF9F5]/95 dark:bg-[#09090b]/95 border-b border-black/5 dark:border-white/10 px-4 sm:px-6 h-12 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => { navigate('/subscription') }}
                    disabled={isProcessing}
                    className={`flex items-center gap-1 pl-1.5 pr-2.5 h-8 rounded-lg transition-colors text-[13px] font-medium focus:outline-none ${
                        isProcessing 
                        ? 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-500' 
                        : 'hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300'
                    }`}
                >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back to plans</span>
                </button>

                <div className="flex items-center gap-1.5">
                    <CircleDot strokeWidth={2.5} className="w-[18px] h-[18px] text-violet-600 dark:text-violet-400" />
                    <span
                        //style={{ fontFamily: WORDMARK_FONT }}
                        className="text-lg font-bold text-gray-900 dark:text-white tracking-tight"
                    >
                        SomaGen
                    </span>
                </div>

                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                    <ShieldCheck className="w-4 h-4 text-black dark:text-white" strokeWidth={1.75} />
                    <span className="hidden sm:block text-[13px] font-medium">Secure checkout</span>
                </div>
            </header>

            {/* Main */}
            <main className="flex-1 w-full max-w-md mx-auto px-4 sm:px-6 py-6 md:py-8 animate-in fade-in duration-300">

                {/* Title */}
                <div className="mb-5">
                    <div
                        //style={{ fontFamily: HEADLINE_FONT }}
                        className="text-2xl font-semibold text-gray-900 dark:text-white mb-1.5 tracking-tight text-center"
                    >
                        Review your subscription
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-[13px] leading-snug text-center">
                        Confirm your plan below. You'll be taken to our secure payment gateway to choose how you'd like to pay.
                    </p>
                </div>

                {/* Order summary */}
                <div className="bg-white dark:bg-[#18181b] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-4">
                    <SummaryRow label="Plan" value={`${frequencyDetail || "Premium"} plan`} />
                    <SummaryRow label="Duration" value={`${duration || 0} days`} />

                    {/* Total (emphasised) */}
                    <div className="flex items-center justify-between gap-4 px-4 py-3 bg-black/[0.02] dark:bg-white/[0.03]">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total</span>
                        <span
                            //style={{ fontFamily: HEADLINE_FONT }}
                            className="text-2xl font-normal text-gray-900 dark:text-white tracking-tight"
                        >
                            UGX {amount ? amount.toLocaleString() : "0"}
                        </span>
                    </div>
                </div>

                {/* Error message */}
                {error && (
                    <div role="alert" className="mb-3 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-[13px] text-red-700 dark:text-red-300">
                        {error}
                    </div>
                )}

                {/* Submit */}
                <button 
                    onClick={handlePesapalPayment}
                    disabled={isProcessing}
                    className={`w-full text-white dark:text-black h-10 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all focus:outline-none ${
                        isProcessing 
                        ? 'bg-neutral-700 dark:bg-neutral-300 cursor-wait' 
                        : 'bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 active:scale-[0.98]'
                    }`}
                >
                    {isProcessing ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Opening secure gateway...</span>
                        </>
                    ) : (
                        <>
                            <span>Proceed to gateway</span>
                            <ChevronRight className="w-4 h-4" />
                        </>
                    )}
                </button>

                {/* Quiet reassurance lines */}
                <div className="mt-4 space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <p className="flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                        PCI-compliant, end-to-end encryption
                    </p>
                    <p className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                        Supports MTN, Airtel, and Visa/Mastercard
                    </p>
                </div>

                {/* Progress: step 2 of 3 */}
                <div className="mt-8">
                    <div className="grid grid-cols-3 gap-2">
                        <div className="h-1 rounded-full bg-black dark:bg-white" />
                        <div className="h-1 rounded-full bg-black dark:bg-white" />
                        <div className="h-1 rounded-full bg-black/10 dark:bg-white/10" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-1.5 text-xs">
                        <span className="text-gray-500 dark:text-gray-400">Plan</span>
                        <span className="font-medium text-black dark:text-white">Review</span>
                        <span className="text-gray-400 dark:text-gray-500">Payment</span>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default PaymentPage;
