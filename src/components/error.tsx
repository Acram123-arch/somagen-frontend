import React, { useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

type Prop = {
    sendMessage: () => Promise<void>;
};

const Error = ({ sendMessage }: Prop) => {
    const [isRetrying, setIsRetrying] = useState(false);

    const handleRetry = async () => {
        setIsRetrying(true);
        try {
            await sendMessage();
        } finally {
            setIsRetrying(false);
        }
    };

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-[20px] px-5 py-4 shadow-sm transition-all">
            
            {/* Icon Container */}
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center shrink-0">
                <WifiOff className="w-5 h-5 text-red-600 dark:text-red-400" strokeWidth={2.5} />
            </div>

            {/* Error Text */}
            <div className="flex-1">
                <h3 className="text-sm font-semibold text-red-800 dark:text-red-200 tracking-tight">
                    Connection Error
                </h3>
                <p className="text-[13.5px] text-red-600/80 dark:text-red-300/80 mt-0.5 leading-relaxed">
                    Something went wrong. Please check your internet connection and try again.
                </p>
            </div>

            {/* Retry Button */}
            <button 
                onClick={handleRetry}
                disabled={isRetrying}
                className="flex items-center gap-2 px-4 py-2.5 sm:py-2 bg-white dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-700 dark:text-red-300 rounded-xl text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-70 disabled:cursor-not-allowed shrink-0 w-full sm:w-auto justify-center shadow-sm"
                aria-label="Retry connection"
            >
                <RefreshCw 
                    className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} 
                    strokeWidth={2.5} 
                />
                {isRetrying ? 'Retrying...' : 'Retry'}
            </button>

        </div>
    );
};

export default Error;