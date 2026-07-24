import { 
    ArrowLeft, 
    ShieldCheck, 
    X, 
    CalendarDays, 
    Calendar, 
    CreditCard, 
    Smartphone, 
    Hash, 
    AlertCircle,
    RefreshCw,
    ArrowRight,
    Headphones 
    } from 'lucide-react';
import { paymentStore } from '../../components/state';
import { useNavigate } from 'react-router-dom';
interface PaymentSuccessfulProps {
    transactionId?: string | null;
    status?: string | null;
    date?:string | null;
    method?:string | null;
    account?:string | null;
    amount?:string | null;
}
const PaymentFailed = ({ transactionId, status,date, method,account,amount }: PaymentSuccessfulProps) => {

    const {frequencyDetail} = paymentStore();
    const navigate = useNavigate();
    return (
        <div className="overflow-auto h-screen bg-[#fafafa] font-sans text-gray-800 flex flex-col">
        {/* Header */}
        <header className="bg-[#0b0f19] text-white py-4 px-6 h-18 flex justify-between items-center sticky top-0 z-50">
            <button className="flex items-center gap-2 text-sm font-medium hover:text-gray-300 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            Back to home
            </button>
            <span className="text-lg font-medium text-white">Payment Failed</span>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-200">
            <ShieldCheck className="w-5 h-5" />
            Secure Payment
            </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-12 flex flex-col items-center">
            
            {/* Failed Graphic */}
            <div className="relative flex justify-center items-center w-32 h-32 mb-4">
            {/* Decorative Confetti Dots */}
            <div className="absolute top-2 right-6 w-2 h-2 bg-[#f87171] rounded-sm transform rotate-45"></div>
            <div className="absolute top-8 left-2 w-1.5 h-1.5 bg-[#ef4444] rounded-full"></div>
            <div className="absolute top-2 -left-2 w-2 h-2 bg-[#d1d5db] rounded-sm transform rotate-12"></div>
            <div className="absolute bottom-6 -right-2 w-2 h-2 bg-[#fca5a5] rounded-full"></div>
            <div className="absolute bottom-4 left-6 w-2 h-2 bg-[#ef4444] rounded-sm transform rotate-45"></div>
            <div className="absolute top-12 right-2 w-1 h-1 bg-[#d1d5db] rounded-full"></div>
            
            {/* Red X Circle */}
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#f87171] flex justify-center items-center relative z-10 p-1">
                <div className="w-full h-full bg-[#ffe4e6] rounded-full flex justify-center items-center">
                <X className="w-10 h-10 text-[#ef4444]" strokeWidth={3} />
                </div>
            </div>
            </div>

            {/* Headings */}
            <h2 className="text-3xl font-bold text-[#0f172a] mb-3 tracking-tight">Payment Failed</h2>
            <p className="text-gray-500 text-center mb-8 max-w-md leading-relaxed">
            We couldn't complete your payment. No amount has been deducted from your account.
            </p>

            {/* Subscription Summary Card */}
            <div className="w-full bg-[#fff5f5] border border-[#ffe4e6] rounded-2xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#ffe4e6] rounded-full flex justify-center items-center shrink-0">
                <CalendarDays className="w-6 h-6 text-[#ef4444]" />
                </div>
                <div>
                <p className="text-sm text-gray-500 mb-0.5">Subscription</p>
                <p className="font-bold text-gray-900 text-lg">{frequencyDetail} Subscription</p>
                <p className="text-sm text-gray-500">AI Tutor Premium</p>
                </div>
            </div>
            <div className="sm:text-right">
                <p className="text-sm text-gray-500 mb-0.5">Amount</p>
                <p className="text-xl font-bold text-[#ef4444]">UGX {amount?.toLocaleString()}</p>
            </div>
            </div>

            {/* Transaction Details Card */}
            <div className="w-full bg-white border border-gray-100 rounded-2xl p-6 mb-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-5">Transaction Details</h3>
            <div className="space-y-4">
                {/* Row 1 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>Date & Time</span>
                </div>
                <div className="text-gray-800 font-medium text-right">{date}</div>
                </div>
                {/* Row 2 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <CreditCard className="w-4 h-4" />
                    <span>Payment Method</span>
                </div>
                <div className="text-gray-800 font-medium text-right flex items-center gap-1.5">
                    {/*<span className="text-[#16a34a] font-bold tracking-tight">M<span className="text-red-500">-</span>PESA</span>*/}
                    {method}
                </div>
                </div>
                {/* Row 3 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <Smartphone className="w-4 h-4" />
                    <span>Payment Account</span>
                </div>
                <div className="text-gray-800 font-medium text-right">{account}</div>
                </div>
                {/* Row 4 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <Hash className="w-4 h-4" />
                    <span>{transactionId || 'TXN-PENDING'}</span>
                </div>
                <div className="text-gray-800 font-medium text-right uppercase">TXN-20250531-104512-8F92K</div>
                </div>
                {/* Row 5 */}
                <div className="flex justify-between items-center text-sm pt-4 mt-2 border-t border-gray-50">
                <div className="flex items-center gap-3 text-gray-500">
                    <AlertCircle className="w-4 h-4" />
                    <span>Status</span>
                </div>
                <div className="bg-[#fee2e2] text-[#b91c1c] px-3 py-1 rounded-full font-medium text-xs">
                    {status || 'pending'}
                </div>
                </div>
            </div>
            </div>

            {/* Why did this happen Card */}
            <div className="w-full bg-[#fff5f5] border border-[#ffe4e6] rounded-2xl p-6 mb-8 flex justify-between items-center gap-4">
            <div className="flex gap-4 items-start">
                <div className="shrink-0 mt-1">
                <AlertCircle className="w-6 h-6 text-[#ef4444]" />
                </div>
                <div className='flex flex-col items-start justify-start'>
                <h4 className="font-bold text-gray-900 mb-2">Why did this happen?</h4>
                <ul className="flex flex-col justify-start items-start list-disc list-inside text-sm text-[#475569] space-y-1 mb-3">
                    <li>Insufficient balance in your account.</li>
                    <li>You may have cancelled the transaction.</li>
                    <li>Network timeout or service temporarily unavailable.</li>
                </ul>
                <p className="text-sm font-medium text-gray-900">
                    Please try again or use a different payment method.
                </p>
                </div>
            </div>
            
            {/* Wallet Illustration Detail */}
            <div className="hidden sm:block relative w-20 h-14 ml-2 shrink-0">
                {/* Wallet base */}
                <div className="absolute inset-0 bg-[#ffd6df] rounded-lg border border-[#ffb3c6]"></div>
                {/* Wallet clasp/pocket */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-5 h-6 bg-[#fff0f3] border border-[#ffb3c6] rounded-l flex items-center pl-1">
                <div className="w-1.5 h-1.5 rounded-full bg-[#ffb3c6]"></div>
                </div>
                {/* Exclamation badge */}
                <div className="absolute -bottom-2 -right-1 bg-[#ef4444] rounded-full w-6 h-6 flex justify-center items-center border-2 border-[#fff5f5]">
                <span className="text-white text-xs font-bold">!</span>
                </div>
            </div>
            </div>

            {/* Action Buttons */}
            <button 
            onClick={()=>{navigate('/subscription')}}
            className="relative w-full bg-[#3b12a8] hover:bg-[#2c0d80] text-white font-medium rounded-xl py-4 mb-4 flex justify-center items-center gap-2 transition-colors">
            <RefreshCw className="w-5 h-5" />
            <span>Try Again</span>
            <ArrowRight className="w-5 h-5 absolute right-5" />
            </button>
            
            <button 
            onClick={()=>{navigate('/subscription')}}
            className="w-full bg-white text-[#3b12a8] font-medium rounded-xl py-4 border border-[#cfbffe] flex justify-center items-center gap-2 hover:bg-[#f5f3ff] transition-colors shadow-sm">
            <CreditCard className="w-5 h-5" />
            Choose Another Payment Method
            </button>

            {/* Footer Support Link */}
            <div className="mt-8 mb-4 flex justify-center items-center gap-2 text-sm text-gray-500">
            <Headphones className="w-4 h-4" />
            <span>
                Need help? <a href="#" className="text-[#3b12a8] font-medium hover:underline">Contact support</a>
            </span>
            </div>

        </main>
        </div>
    );
    };

export default PaymentFailed;