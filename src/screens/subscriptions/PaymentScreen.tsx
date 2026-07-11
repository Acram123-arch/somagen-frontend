import { useState } from 'react';
import { 
    ChevronLeft, 
    ShieldCheck, 
    Lock, 
    Calendar, 
    ChevronRight, 
    Check,
    CircleDot,
    Loader2 // <-- Added Loader2 for the spinning animation
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { paymentStore } from "../../components/state";
import api from '../../services/api';

const PaymentPage = () => {
    const navigate = useNavigate();
    const { amount, frequencyDetail, duration, frequency } = paymentStore();
    const [isProcessing, setIsProcessing] = useState(false);

    const handlePesapalPayment = async () => {
        setIsProcessing(true);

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
            
            // Redirect to Pesapal secure checkout page
            if (response.data && response.data.redirect_url) {
                window.location.href = response.data.redirect_url;
            } else {
                console.error("Invalid response from server:", response.data);
                // Optional: You could add a toast error here
            }
        } catch (error) {
            console.error("Failed to Initiate Payment:", error);
        } finally {
            // We only set this to false if it fails. If it succeeds, the page is redirecting anyway.
            setIsProcessing(false); 
        }
    };

    return (
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col">
        
            {/* Glassmorphic Header */}
            <header className="bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => { navigate('/subscription') }}
                    disabled={isProcessing}
                    className={`flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl transition-colors text-sm font-semibold focus:outline-none ${
                        isProcessing 
                        ? 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-500' 
                        : 'hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300'
                    }`}
                >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back to plans</span>
                </button>
                
                <div className="flex items-center gap-2.5">
                    <div className="bg-gradient-to-tr from-violet-600 to-blue-500 p-1.5 rounded-xl">
                        <CircleDot strokeWidth={3} className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Singularity</span>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="bg-emerald-50 dark:bg-emerald-500/10 p-2 rounded-full hidden xs:block">
                        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="hidden sm:block text-right">
                        <p className="text-sm font-bold text-gray-900 dark:text-white leading-none mb-1">Secure checkout</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-none">Your connection is encrypted</p>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 md:py-16 animate-in fade-in slide-in-from-bottom-4 duration-300">
                
                <div className="bg-white dark:bg-[#121214] rounded-[28px] border border-gray-200/60 dark:border-white/5 p-6 sm:p-10 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] relative overflow-hidden">
                
                    {/* Optional: Subtle loading overlay gradient when processing */}
                    {isProcessing && (
                        <div className="absolute inset-0 bg-white/40 dark:bg-[#121214]/40 backdrop-blur-[1px] z-10 transition-all duration-300 rounded-[28px]"></div>
                    )}

                    {/* Title Area */}
                    <div className="text-center mb-8 relative z-20">
                        <div className="w-16 h-16 bg-violet-50 dark:bg-violet-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock className="w-7 h-7 text-violet-600 dark:text-violet-400" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">Review your subscription</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-md mx-auto">
                            Confirm your plan details below. You will be redirected to our secure payment gateway to choose your preferred payment method.
                        </p>
                    </div>

                    {/* Summary Card */}
                    <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-6 border border-gray-100 dark:border-transparent mb-8 relative z-20">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">Selected Plan</p>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{frequencyDetail || "Premium"} Plan</h3>
                            </div>
                            <div className="p-2 bg-white dark:bg-white/10 rounded-xl border border-gray-200/50 dark:border-transparent shadow-sm">
                                <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            </div>
                        </div>
                        
                        <div className="flex justify-between items-end border-t border-gray-200/60 dark:border-white/10 pt-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">Total Amount</p>
                                <p className="text-violet-600 dark:text-violet-400 font-extrabold text-3xl tracking-tight">UGX {amount ? amount.toLocaleString() : "0"}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Duration</p>
                                <p className="font-bold text-gray-900 dark:text-white text-sm">{duration || 0} days</p>
                            </div>
                        </div>
                    </div>

                    {/* Security Notice */}
                    <div className="flex items-center justify-center gap-3 mb-8 bg-emerald-50/50 dark:bg-emerald-500/5 py-3 px-4 rounded-xl border border-emerald-100 dark:border-emerald-500/10 relative z-20">
                        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            PCI-Compliant End-to-End Encryption
                        </p>
                    </div>

                    {/* Submit Action */}
                    <div className="flex flex-col items-center relative z-20">
                        <button 
                            onClick={handlePesapalPayment}
                            disabled={isProcessing}
                            className={`w-full text-white px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2.5 transition-all focus:outline-none ${
                                isProcessing 
                                ? 'bg-violet-500 cursor-wait shadow-inner' 
                                : 'bg-violet-600 hover:bg-violet-700 shadow-lg shadow-violet-600/20 active:scale-[0.98]'
                            }`}
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span className="animate-pulse">Opening Secure Gateway...</span>
                                </>
                            ) : (
                                <>
                                    <span>Proceed to Gateway</span>
                                    <ChevronRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                        <div className="flex items-center gap-1.5 mt-4 text-gray-400 dark:text-gray-500 text-xs font-semibold">
                            <div className="bg-gray-200 dark:bg-white/10 rounded-full p-0.5">
                                <Check className="w-3 h-3 text-gray-500 dark:text-gray-400" strokeWidth={3} />
                            </div>
                            <span>Supports MTN, Airtel, and VISA/Mastercard</span>
                        </div>
                    </div>
                
                </div>

                {/* Step Tracking Indicators */}
                <div className="flex items-center justify-center gap-2 sm:gap-4 pb-4 mt-12 max-w-md mx-auto">
                    {/* Step 1 */}
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" strokeWidth={3} />
                        </div>
                        <span className="text-xs font-semibold text-gray-500 hidden sm:block">Plan Tier</span>
                    </div>
                    
                    <div className="flex-1 max-w-[40px] border-t-2 border-dashed border-gray-300 dark:border-gray-800"></div>
                    
                    {/* Step 2 */}
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-md shadow-violet-600/10">
                            2
                        </div>
                        <span className="text-xs font-bold text-violet-600 dark:text-violet-400">Review</span>
                    </div>
                    
                    <div className="flex-1 max-w-[40px] border-t-2 border-dashed border-gray-300 dark:border-gray-800"></div>
                    
                    {/* Step 3 */}
                    <div className="flex items-center gap-2 opacity-40">
                        <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-400 flex items-center justify-center text-xs font-bold shrink-0">
                            3
                    </div>
                        <span className="text-xs font-semibold text-gray-500 hidden sm:block">Payment</span>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default PaymentPage;