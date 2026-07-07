import { CircleDot, ArrowLeft, HelpCircle, User, Check, Sparkles } from "lucide-react";
import { useNavigate } from 'react-router-dom';

const data = [
    {
        id: 0,
        frequency: '7 days',
        amount: 'UGX 3000'
    },
    {
        id: 1,
        frequency: '1 month',
        amount: 'UGX 10000'
    },
    {
        id: 2,
        frequency: '3 months',
        amount: 'UGX 25000'
    }
];

// Standard features included in all plans to make the cards look complete
const includedFeatures = [
    "Unlimited AI queries",
    "Priority processing",
    "Advanced study tools",
    "Cancel anytime"
];

const PaymentScreen = () => {
    const navigate = useNavigate();
    
    return ( 
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] font-sans relative pb-20">
            
            {/* Background Ambient Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-violet-600/20 dark:bg-violet-500/10 blur-[100px] rounded-full pointer-events-none"></div>

            {/* Glassmorphic Header */}
            <header className="sticky top-0 bg-white/70 dark:bg-[#09090b]/70 backdrop-blur-xl px-4 md:px-8 z-50 h-16 border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between">
                
                {/* Left Section: Back Button & Brand */}
                <div className="flex items-center gap-3 md:gap-6 h-full">
                    <button 
                        onClick={() => navigate(-1)} 
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors p-2 -ml-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                    >
                        <ArrowLeft size={20} />
                        <span className="hidden sm:inline font-semibold text-sm">Back</span>
                    </button>
                    
                    <div className="h-5 w-px bg-gray-300 dark:bg-gray-800 hidden sm:block"></div>

                    <div 
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
                    >
                        <div className="bg-gradient-to-tr from-violet-600 to-blue-500 p-1 rounded-lg">
                            <CircleDot strokeWidth={3} size={18} className="text-white" />
                        </div>
                        <span className="font-bold text-lg text-gray-900 dark:text-white hidden md:block tracking-tight">Singularity</span>
                    </div>
                </div>
                
                {/* Right Section: Help & User Profile */}
                <div className="flex items-center gap-4 md:gap-6">
                    <button 
                        className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                        onClick={() => alert("Open support chat/modal")}
                    >
                        <HelpCircle size={18} />
                        <span className="hidden sm:inline">Help</span>
                    </button>

                    <div className="flex items-center gap-3 pl-2 sm:pl-4 sm:border-l border-gray-200 dark:border-gray-800">
                        <div className="flex-col items-end hidden md:flex">
                            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Student Account</span>
                        </div>
                        
                        <div className="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center border border-violet-200 dark:border-violet-500/20 cursor-pointer hover:bg-violet-200 dark:hover:bg-violet-500/20 transition-colors">
                            <User size={16} className="text-violet-700 dark:text-violet-400" />
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex flex-col w-full items-center relative z-10">
                {/* Header Text Container */}
                <div className="text-center px-4 pt-16 md:pt-24 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
                        Choose your plan
                    </h1>
                    <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium">
                        Join thousands of students discovering a better way to study and learn with AI.
                    </p>
                </div>

                {/* Responsive Grid Container */}
                <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-center">
                        {data.map((item, index) => {
                            const isPopular = index === 1; // Highlight the middle tier

                            return (
                                <div
                                    key={item.id}
                                    className={`relative flex flex-col bg-white dark:bg-[#121214] rounded-3xl transition-all duration-300 hover:-translate-y-2 
                                    ${isPopular 
                                        ? 'border-2 border-violet-500 shadow-xl shadow-violet-500/10 md:scale-105 z-10' 
                                        : 'border border-gray-200 dark:border-white/5 shadow-lg shadow-black/5 hover:shadow-xl dark:shadow-none'
                                    }`}
                                >
                                    {/* Popular Badge */}
                                    {isPopular && (
                                        <div className="absolute -top-4 left-0 right-0 flex justify-center">
                                            <span className="bg-gradient-to-r from-violet-600 to-blue-500 text-white text-xs font-bold uppercase tracking-wider py-1.5 px-4 rounded-full flex items-center gap-1 shadow-lg">
                                                <Sparkles size={14} />
                                                Most Popular
                                            </span>
                                        </div>
                                    )}

                                    <div className="p-8">
                                        {/* Frequency */}
                                        <div className="text-left mb-6">
                                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                                                {item.frequency}
                                            </h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">One-time payment</p>
                                        </div>
                                        
                                        {/* Amount */}
                                        <div className="mb-6">
                                            <span className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                                                {/* Formatting the UGX amount slightly to look cleaner */}
                                                {item.amount.replace('UGX ', '')}
                                            </span>
                                            <span className="text-gray-500 dark:text-gray-400 font-semibold ml-1">UGX</span>
                                        </div>

                                        {/* Subscribe Button */}
                                        <button
                                            onClick={() => navigate("/subscription/payment")}
                                            className={`w-full py-3.5 rounded-2xl flex items-center justify-center text-sm font-bold transition-all duration-200 active:scale-[0.98]
                                                ${isPopular 
                                                    ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/25' 
                                                    : 'bg-violet-50 dark:bg-white/5 hover:bg-violet-100 dark:hover:bg-white/10 text-violet-700 dark:text-white'
                                                }
                                            `} 
                                        >
                                            Get Started
                                        </button>
                                    </div>

                                    {/* Features List */}
                                    <div className="p-8 pt-0 border-t border-gray-100 dark:border-white/5 mt-auto">
                                        <ul className="mt-6 space-y-4">
                                            {includedFeatures.map((feature, idx) => (
                                                <li key={idx} className="flex items-start gap-3">
                                                    <div className="shrink-0 mt-0.5 rounded-full bg-violet-100 dark:bg-violet-500/20 p-1">
                                                        <Check size={12} className="text-violet-600 dark:text-violet-400" strokeWidth={3} />
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                                        {feature}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PaymentScreen;