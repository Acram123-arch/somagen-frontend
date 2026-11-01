import { useState } from 'react';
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
        <div className="flex items-center gap-2.5 sm:gap-4 w-full bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-xl sm:rounded-[20px] px-3 py-2.5 sm:px-5 sm:py-4 shadow-sm transition-all">

            {/* Icon */}
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center shrink-0">
                <WifiOff
                    className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-red-600 dark:text-red-400"
                    strokeWidth={2.5}
                />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
                <h3 className="text-xs sm:text-sm font-semibold text-red-800 dark:text-red-200 tracking-tight">
                    Connection Error
                </h3>
                <p className="text-[11.5px] sm:text-[13.5px] text-red-600/80 dark:text-red-300/80 leading-snug sm:leading-relaxed sm:mt-0.5 line-clamp-2">
                    Something went wrong. Check your connection and try again.
                </p>
            </div>

            {/* Retry */}
            <button
                onClick={handleRetry}
                disabled={isRetrying}
                className="flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 bg-white dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-700 dark:text-red-300 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-70 disabled:cursor-not-allowed shrink-0 shadow-sm"
                aria-label="Retry connection"
            >
                <RefreshCw
                    className={`w-3 h-3 sm:w-4 sm:h-4 ${isRetrying ? 'animate-spin' : ''}`}
                    strokeWidth={2.5}
                />
                <span className={isRetrying ? 'hidden sm:inline' : ''}>
                    {isRetrying ? 'Retrying...' : 'Retry'}
                </span>
            </button>
        </div>
    );
};

export default Error;