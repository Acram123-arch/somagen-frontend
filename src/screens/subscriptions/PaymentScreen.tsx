import { useState } from 'react';
import { 
    ChevronLeft, 
    ShieldCheck, 
    Lock, 
    Calendar, 
    Lightbulb, 
    Phone, 
    ChevronRight, 
    Check,
    CircleDot,
    CreditCard,
    Wallet,
    Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { paymentStore } from "../../components/state";

const PaymentPage = () => {
    const [selectedMethod, setSelectedMethod] = useState('mtn');
    const [phone, setPhone] = useState('');
    const [validationError, setValidationError] = useState(false);
    
    const navigate = useNavigate();
    const { amount, frequencyDetail, duration } = paymentStore();

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, ''); // Numeric only
        if (value.length <= 9) {
            setPhone(value);
            if (validationError) setValidationError(false);
        }
    };

    const handleProceedToPay = () => {
        if ((selectedMethod === 'mtn' || selectedMethod === 'airtel') && phone.length < 9) {
            setValidationError(true);
            return;
        }
        // Proceed with checkout pipeline
        navigate('/subscription/payment/confirmation');
    };

    return (
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col">
        
            {/* Glassmorphic Header */}
            <header className="bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-50">
                <button 
                    onClick={() => { navigate('/subscription') }}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-sm font-semibold text-gray-700 dark:text-gray-300 focus:outline-none"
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
            <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 animate-in fade-in slide-in-from-bottom-4 duration-300">
                
                <div className="bg-white dark:bg-[#121214] rounded-[28px] border border-gray-200/60 dark:border-white/5 p-5 sm:p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
                
                    {/* Summary Section */}
                    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 mb-8">
                        {/* Summary Card */}
                        <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-5 border border-gray-100 dark:border-transparent w-full lg:w-72 shrink-0 flex flex-col justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">You selected</p>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">{frequencyDetail || "Premium"} Plan</h3>
                            </div>
                            <div className="flex justify-between items-end border-t border-gray-200/60 dark:border-white/10 pt-4">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">Total Amount</p>
                                    <p className="text-violet-600 dark:text-violet-400 font-extrabold text-2xl tracking-tight">UGX {amount ? amount.toLocaleString() : "0"}</p>
                                </div>
                                <div className="flex gap-2 items-center text-right">
                                    <div className="p-1.5 bg-white dark:bg-white/10 rounded-lg border border-gray-200/50 dark:border-transparent shadow-sm">
                                        <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Duration</p>
                                        <p className="font-bold text-gray-900 dark:text-white text-sm">{duration || 0} days</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description Title Area */}
                        <div className="flex items-start gap-4 flex-1 lg:pt-2">
                            <div className="w-12 h-12 bg-violet-50 dark:bg-violet-500/10 rounded-full flex items-center justify-center shrink-0">
                                <Lock className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1.5 tracking-tight">Choose payment method</h2>
                                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">Select your preferred transaction standard below to fulfill the invoice securely.</p>
                            </div>
                        </div>
                    </div>

                    {/* Payment Methods Choice Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        {/* MTN Mobile Money */}
                        <label className={`relative flex items-center p-4 rounded-2xl cursor-pointer border-2 transition-all ${selectedMethod === 'mtn' ? 'border-violet-500 bg-violet-50/30 dark:bg-violet-500/5 shadow-sm' : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 bg-transparent'}`}>
                            <input type="radio" name="paymentMethod" value="mtn" checked={selectedMethod === 'mtn'} onChange={() => setSelectedMethod('mtn')} className="sr-only" />
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 shrink-0 ${selectedMethod === 'mtn' ? 'border-violet-500' : 'border-gray-300 dark:border-gray-700'}`}>
                                {selectedMethod === 'mtn' && <div className="w-2.5 h-2.5 bg-violet-500 rounded-full"></div>}
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#ffcc00] rounded-xl flex items-center justify-center relative overflow-hidden shrink-0 shadow-inner">
                                    <Phone className="w-5 h-5 text-gray-900" />
                                    <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-red-500 rounded-full opacity-20"></div>
                                    <div className="absolute -top-2 -left-2 w-6 h-6 bg-green-500 rounded-full opacity-20"></div>
                                </div>
                                <span className="font-bold text-gray-900 dark:text-white text-sm leading-tight">MTN Mobile MM</span>
                            </div>
                        </label>

                        {/* Airtel Money */}
                        <label className={`relative flex items-center p-4 rounded-2xl cursor-pointer border-2 transition-all ${selectedMethod === 'airtel' ? 'border-violet-500 bg-violet-50/30 dark:bg-violet-500/5 shadow-sm' : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 bg-transparent'}`}>
                            <input type="radio" name="paymentMethod" value="airtel" checked={selectedMethod === 'airtel'} onChange={() => setSelectedMethod('airtel')} className="sr-only" />
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 shrink-0 ${selectedMethod === 'airtel' ? 'border-violet-500' : 'border-gray-300 dark:border-gray-700'}`}>
                                {selectedMethod === 'airtel' && <div className="w-2.5 h-2.5 bg-violet-500 rounded-full"></div>}
                            </div>
                            <div className="flex flex-col items-start justify-center">
                                <div className="text-[#e21b22] font-black italic text-xl tracking-tighter leading-none mb-0.5">airtel</div>
                                <span className="text-gray-500 dark:text-gray-400 font-medium text-xs">Airtel Money</span>
                            </div>
                        </label>

                        {/* Cards */}
                        <label className={`relative flex items-center p-4 rounded-2xl cursor-pointer border-2 transition-all ${selectedMethod === 'card' ? 'border-violet-500 bg-violet-50/30 dark:bg-violet-500/5 shadow-sm' : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 bg-transparent'}`}>
                            <input type="radio" name="paymentMethod" value="card" checked={selectedMethod === 'card'} onChange={() => setSelectedMethod('card')} className="sr-only" />
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 shrink-0 ${selectedMethod === 'card' ? 'border-violet-500' : 'border-gray-300 dark:border-gray-700'}`}>
                                {selectedMethod === 'card' && <div className="w-2.5 h-2.5 bg-violet-500 rounded-full"></div>}
                            </div>
                            <div className="flex flex-col items-start justify-center">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <CreditCard size={18} className="text-gray-700 dark:text-gray-300" />
                                    <span className="text-[#1a1f71] dark:text-white font-extrabold text-sm tracking-tight">VISA</span>
                                </div>
                                <span className="text-gray-500 dark:text-gray-400 font-medium text-xs">Debit or Credit Card</span>
                            </div>
                        </label>

                        {/* Pesapal */}
                        <label className={`relative flex items-center p-4 rounded-2xl cursor-pointer border-2 transition-all ${selectedMethod === 'pesapal' ? 'border-violet-500 bg-violet-50/30 dark:bg-violet-500/5 shadow-sm' : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 bg-transparent'}`}>
                            <input type="radio" name="paymentMethod" value="pesapal" checked={selectedMethod === 'pesapal'} onChange={() => setSelectedMethod('pesapal')} className="sr-only" />
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 shrink-0 ${selectedMethod === 'pesapal' ? 'border-violet-500' : 'border-gray-300 dark:border-gray-700'}`}>
                                {selectedMethod === 'pesapal' && <div className="w-2.5 h-2.5 bg-violet-500 rounded-full"></div>}
                            </div>
                            <div className="flex flex-col items-start justify-center">
                                <div className="flex items-center gap-0.5 leading-none mb-0.5">
                                    <Wallet size={14} className="text-blue-600 mr-1" />
                                    <span className="text-blue-600 font-extrabold text-sm tracking-tight">pesa</span>
                                    <span className="text-red-500 font-extrabold text-sm tracking-tight">pal</span>
                                </div>
                                <span className="text-gray-500 dark:text-gray-400 font-medium text-xs">Pesapal e-Wallet</span>
                            </div>
                        </label>
                    </div>

                    {/* Contextual Instructions Box */}
                    <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 mb-8 flex gap-4 transition-all duration-300">
                        <div className="w-10 h-10 bg-amber-500 dark:bg-amber-600 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-md shadow-amber-500/10">
                            <Lightbulb className="w-5 h-5 text-white" />
                        </div>
                        
                        {(selectedMethod === 'mtn' || selectedMethod === 'airtel') ? (
                            <ol className="list-decimal list-inside text-sm md:text-base text-gray-700 dark:text-gray-300 space-y-1.5 font-medium flex flex-col justify-center items-start">
                                <li>Provide your registered mobile money phone number below.</li>
                                <li>Click proceed and an authorization prompt will appear directly on your handset screen.</li>
                                <li>Input your wallet PIN code to authorize the subscription charge securely.</li>
                            </ol>
                        ) : (
                            <div className="text-sm md:text-base text-gray-700 dark:text-gray-300 font-medium flex flex-col justify-center items-start">
                                <p className="font-bold text-gray-900 dark:text-white mb-0.5">Gateway Redirection Notice:</p>
                                <p className="text-gray-500 dark:text-gray-400 text-sm">Clicking proceed will transfer you to our integrated PCI-compliant bank operator window to log card digits securely.</p>
                            </div>
                        )}
                    </div>

                    {/* Dynamic Inputs Wrapper Area */}
                    {(selectedMethod === 'mtn' || selectedMethod === 'airtel') ? (
                        <div className="border border-gray-200/80 dark:border-white/5 rounded-2xl p-6 mb-8 bg-white dark:bg-[#161619] animate-in fade-in duration-200">
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl flex items-center justify-center">
                                    <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 transform -scale-x-100" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Provide account line details</h3>
                            </div>
                            
                            <div className={`flex rounded-2xl border overflow-hidden transition-all bg-white dark:bg-[#121214] ${
                                validationError ? 'border-red-500 ring-4 ring-red-500/10' : 'border-gray-300 dark:border-white/10 focus-within:ring-4 focus-within:ring-violet-500/10 focus-within:border-violet-500/50'
                            }`}>
                                {/* Country Code Badge Indicator */}
                                <div className="flex items-center gap-2.5 bg-gray-50 dark:bg-white/5 border-r border-gray-300 dark:border-white/10 px-4 py-3.5 select-none shrink-0">
                                    <div className="w-6 h-4 rounded-sm flex flex-col overflow-hidden border border-gray-300/30 shadow-sm shrink-0">
                                        <div className="bg-black flex-1"></div>
                                        <div className="bg-[#fcd116] flex-1"></div>
                                        <div className="bg-[#ce1126] flex-1"></div>
                                        <div className="bg-black flex-1"></div>
                                        <div className="bg-[#fcd116] flex-1"></div>
                                        <div className="bg-[#ce1126] flex-1"></div>
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white text-base">+256</span>
                                </div>
                                
                                {/* Phone Input Field */}
                                <div className="relative flex-1">
                                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                        <Phone className="w-4 h-4 text-gray-400 transform -scale-x-100" />
                                    </div>
                                    <input 
                                        type="tel" 
                                        placeholder="7XX XXX XXX" 
                                        value={phone}
                                        onChange={handlePhoneChange}
                                        className="w-full pl-11 pr-4 py-3.5 bg-transparent focus:outline-none text-base text-gray-900 dark:text-white font-semibold placeholder-gray-400 dark:placeholder-gray-600 tracking-wider" 
                                    />
                                </div>
                            </div>
                            {validationError && (
                                <p className="text-xs font-semibold text-red-500 mt-2 ml-1">Please enter a valid 9-digit telephone configuration number.</p>
                            )}
                            <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-2.5 ml-1">Confirm that your line corresponds directly with active cellular assets.</p>
                        </div>
                    ) : (
                        <div className="border border-dashed border-gray-200 dark:border-white/10 rounded-2xl p-6 mb-8 text-center bg-gray-50/50 dark:bg-white/[0.01] animate-in fade-in duration-200">
                            <Info size={20} className="mx-auto text-gray-400 mb-2" />
                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">No additional registration parameters needed here.</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Press the main action workflow button below to process securely.</p>
                        </div>
                    )}

                    {/* Footer Area Action Controls */}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 mt-8">
                        {/* Security Badge Flag */}
                        <div className="flex items-center gap-3 w-full md:w-auto bg-gray-50 dark:bg-white/5 p-4 md:p-0 rounded-2xl border border-gray-100 dark:border-transparent md:border-none">
                            <div className="w-11 h-11 bg-white dark:bg-white/10 border border-emerald-100 dark:border-transparent rounded-xl flex items-center justify-center shrink-0 shadow-sm md:shadow-none">
                                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <p className="font-bold text-gray-900 dark:text-white text-base leading-none mb-0.5">End-to-End Encryption</p>
                                <p className="text-gray-400 dark:text-gray-500 text-xs font-medium">Data transmissions are tokenized safely</p>
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex flex-col items-center md:items-end w-full md:w-auto">
                            <button 
                                onClick={handleProceedToPay}
                                className="w-full md:w-auto bg-violet-600 hover:bg-violet-700 text-white px-8 py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-violet-600/20 active:scale-[0.98] focus:outline-none"
                            >
                                <Lock className="w-4 h-4" />
                                <span>Proceed to Pay UGX {amount ? amount.toLocaleString() : "0"}</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                            <div className="flex items-center gap-1.5 mt-3 text-gray-400 dark:text-gray-500 text-xs font-semibold">
                                <div className="bg-violet-600 dark:bg-violet-500/20 rounded-full p-0.5">
                                    <Check className="w-3 h-3 text-white dark:text-violet-400" strokeWidth={3} />
                                </div>
                                <span>A billing validation dialogue will follow immediately</span>
                            </div>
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
                        <span className="text-xs font-bold text-violet-600 dark:text-violet-400">Checkout</span>
                    </div>
                    
                    <div className="flex-1 max-w-[40px] border-t-2 border-dashed border-gray-300 dark:border-gray-800"></div>
                    
                    {/* Step 3 */}
                    <div className="flex items-center gap-2 opacity-40">
                        <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-400 flex items-center justify-center text-xs font-bold shrink-0">
                            3
                    </div>
                        <span className="text-xs font-semibold text-gray-500 hidden sm:block">Activation</span>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default PaymentPage;