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
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-black/5 dark:border-white/10 last:border-b-0">
        <span className="text-[18px] text-gray-500 dark:text-gray-400">{label}</span>
        <span className="text-[18px] font-medium text-gray-900 dark:text-white text-right">{value}</span>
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
            <header className="bg-[#FAF9F5]/95 dark:bg-[#09090b]/95 border-b border-black/5 dark:border-white/10 px-4 sm:px-8 h-14 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => { navigate('/subscription') }}
                    disabled={isProcessing}
                    className={`flex items-center gap-1 pl-2 pr-3 h-9 rounded-lg transition-colors text-sm font-medium focus:outline-none ${
                        isProcessing 
                        ? 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-500' 
                        : 'hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300'
                    }`}
                >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back to plans</span>
                </button>

                <div className="flex items-center gap-2">
                    <CircleDot strokeWidth={2.5} className="w-[22px] h-[22px] text-violet-600 dark:text-violet-400" />
                    <span
                        //style={{ fontFamily: WORDMARK_FONT }}
                        className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight"
                    >
                        SomaGen
                    </span>
                </div>

                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <ShieldCheck className="w-[18px] h-[18px] text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
                    <span className="hidden sm:block text-sm font-medium">Secure checkout</span>
                </div>
            </header>

            {/* Main */}
            <main className="flex-1 w-full max-w-xl mx-auto px-4 sm:px-6 py-8 md:py-14 animate-in fade-in duration-300">

                {/* Title */}
                <div className="mb-7">
                    <div
                        //style={{ fontFamily: HEADLINE_FONT }}
                        className="text-3xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight text-center"
                    >
                        Review your subscription
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed text-center">
                        Confirm your plan below. You'll be taken to our secure payment gateway to choose how you'd like to pay.
                    </p>
                </div>

                {/* Order summary */}
                <div className="bg-white dark:bg-[#18181b] rounded-xl border border-black/10 dark:border-white/10 overflow-hidden mb-6">
                    <SummaryRow label="Plan" value={`${frequencyDetail || "Premium"} plan`} />
                    <SummaryRow label="Duration" value={`${duration || 0} days`} />

                    {/* Total (emphasised) */}
                    <div className="flex items-center justify-between gap-4 px-5 py-4 bg-black/[0.02] dark:bg-white/[0.03]">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total</span>
                        <span
                            //style={{ fontFamily: HEADLINE_FONT }}
                            className="text-3xl font-normal text-gray-900 dark:text-white tracking-tight"
                        >
                            UGX {amount ? amount.toLocaleString() : "0"}
                        </span>
                    </div>
                </div>

                {/* Error message */}
                {error && (
                    <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-sm text-red-700 dark:text-red-300">
                        {error}
                    </div>
                )}

                {/* Submit */}
                <button 
                    onClick={handlePesapalPayment}
                    disabled={isProcessing}
                    className={`w-full text-white h-12 rounded-xl font-medium text-[18px] flex items-center justify-center gap-2 transition-all focus:outline-none ${
                        isProcessing 
                        ? 'bg-violet-500 cursor-wait' 
                        : 'bg-violet-600 hover:bg-violet-700 active:scale-[0.98]'
                    }`}
                >
                    {isProcessing ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Opening secure gateway...</span>
                        </>
                    ) : (
                        <>
                            <span>Proceed to gateway</span>
                            <ChevronRight className="w-5 h-5" />
                        </>
                    )}
                </button>

                {/* Quiet reassurance lines */}
                <div className="mt-5 space-y-2 text-xs text-gray-500 dark:text-gray-400 text-[15px]">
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
                <div className="mt-12">
                    <div className="grid grid-cols-3 gap-2">
                        <div className="h-1 rounded-full bg-violet-600" />
                        <div className="h-1 rounded-full bg-violet-600" />
                        <div className="h-1 rounded-full bg-black/10 dark:bg-white/10" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2 text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Plan</span>
                        <span className="font-medium text-violet-700 dark:text-violet-400">Review</span>
                        <span className="text-gray-400 dark:text-gray-500">Payment</span>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default PaymentPage;
