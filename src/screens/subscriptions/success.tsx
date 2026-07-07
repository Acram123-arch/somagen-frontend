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
    Headphones 
    } from 'lucide-react';
import { useNavigate} from 'react-router-dom';

const PaymentSuccessful = () => {
    const navigate = useNavigate();
    return (
        <div className="overflow-auto h-screen bg-[#fafafa] font-sans text-gray-800 flex flex-col">
        {/* Header */}
        <header className="bg-[#0b0f19] text-white py-4 px-6 flex justify-between items-center sticky top-0 z-50 h-18">
            <button 
            onClick={()=>{navigate('/')}}
            className="flex items-center gap-2 text-sm font-medium hover:text-gray-300 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            Back to home
            </button>
            <span className="text-lg font-medium text-white">Payment Successful</span>
            <div className="flex items-center gap-2 text-sm font-medium text-gray-200">
            <ShieldCheck className="w-5 h-5" />
            Secure Payment
            </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-12 flex flex-col items-center">
            
            {/* Success Graphic */}
            <div className="relative flex justify-center items-center w-28 h-28 mb-4">
            {/* Decorative Confetti Dots */}
            <div className="absolute top-2 right-2 w-2 h-2 bg-[#8b5cf6] rounded-sm transform rotate-45"></div>
            <div className="absolute top-6 left-0 w-1.5 h-1.5 bg-[#10b981] rounded-full"></div>
            <div className="absolute top-4 -left-4 w-1.5 h-1.5 bg-[#f59e0b] rounded-sm transform rotate-12"></div>
            <div className="absolute bottom-2 right-0 w-2 h-2 bg-[#f59e0b] rounded-sm transform rotate-45"></div>
            <div className="absolute bottom-6 left-2 w-2 h-2 bg-[#10b981] rounded-sm transform rotate-12"></div>
            <div className="absolute top-12 -right-4 w-1 h-1 bg-[#8b5cf6] rounded-full"></div>
            
            {/* Green Checkmark Circle */}
            <div className="w-20 h-20 bg-[#dcfce7] border-[3px] border-[#22c55e] rounded-full flex justify-center items-center z-10 relative">
                <div className="absolute -inset-3 border border-[#dcfce7] rounded-full"></div>
                <Check className="w-10 h-10 text-[#22c55e]" strokeWidth={4} />
            </div>
            </div>

            {/* Headings */}
            <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Payment Successful!</h2>
            <p className="text-gray-500 text-center mb-8">
            Your payment has been received and your subscription is now active.
            </p>

            {/* Subscription Summary Card */}
            <div className="w-full bg-[#f2fdf4] border border-[#dcfce7] rounded-2xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#dcfce7] rounded-full flex justify-center items-center shrink-0">
                <FileText className="w-6 h-6 text-[#16a34a]" />
                </div>
                <div className='flex flex-col items-start justify-start'>
                <p className="text-sm text-gray-500 mb-0.5">Subscription</p>
                <p className="font-bold text-gray-900 text-lg">1 Month Subscription</p>
                <p className="text-sm text-gray-500">AI Tutor Premium</p>
                </div>
            </div>
            <div className="sm:text-right">
                <p className="text-sm text-gray-500 mb-0.5">Amount Paid</p>
                <p className="text-xl font-bold text-[#16a34a]">UGX 10,000</p>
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
                <div className="text-gray-800 font-medium text-right">May 31, 2025 • 10:45 AM</div>
                </div>
                {/* Row 2 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <CreditCard className="w-4 h-4" />
                    <span>Payment Method</span>
                </div>
                <div className="text-gray-800 font-medium text-right flex items-center gap-1.5">
                    <span className="text-[#16a34a] font-bold tracking-tight">M<span className="text-red-500">-</span>PESA</span>
                    M-Pesa
                </div>
                </div>
                {/* Row 3 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <Smartphone className="w-4 h-4" />
                    <span>Mobile Number</span>
                </div>
                <div className="text-gray-800 font-medium text-right">+256 7XX XXX XXX</div>
                </div>
                {/* Row 4 */}
                <div className="flex justify-between items-center text-sm py-1">
                <div className="flex items-center gap-3 text-gray-500">
                    <Hash className="w-4 h-4" />
                    <span>Transaction ID</span>
                </div>
                <div className="text-gray-800 font-medium text-right uppercase">TXN-20250531-104512-8F92K</div>
                </div>
                {/* Row 5 */}
                <div className="flex justify-between items-center text-sm pt-4 mt-2 border-t border-gray-50">
                <div className="flex items-center gap-3 text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>Status</span>
                </div>
                <div className="bg-[#dcfce7] text-[#15803d] px-3 py-1 rounded-full font-medium text-xs">
                    Completed
                </div>
                </div>
            </div>
            </div>

            {/* Thank You Note */}
            <div className="w-full bg-[#f3efff] border border-[#ede9fe] rounded-2xl p-5 mb-8 flex gap-4">
            <div className="w-10 h-10 bg-white border-2 border-[#4c1d95] rounded-full flex justify-center items-center shrink-0 mt-1">
                <Star className="w-5 h-5 text-[#4c1d95] fill-[#4c1d95]" />
            </div>
            <div>
                <h4 className="font-bold text-gray-900 mb-1">Thank you!</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                Your subscription is now active. You can start using all premium features.<br/>
                A confirmation SMS has been sent to your phone.
                </p>
            </div>
            </div>

            {/* Action Buttons */}
            <button 
            onClick={()=>{navigate('/')}}
            className="w-full bg-[#3b12a8] hover:bg-[#2c0d80] text-white font-medium rounded-xl py-4 mb-4 flex justify-center items-center gap-2 transition-colors">
            Go to Chat
            <ArrowRight className="w-5 h-5" />
            </button>
            <button className="w-full bg-white text-[#3b12a8] font-medium rounded-xl py-4 border border-[#cfbffe] flex justify-center items-center gap-2 hover:bg-[#f5f3ff] transition-colors shadow-sm">
            <Download className="w-5 h-5" />
            Download Receipt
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

export default PaymentSuccessful;