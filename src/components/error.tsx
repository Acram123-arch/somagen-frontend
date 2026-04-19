type Prop = {
    sendMessage: () => Promise<void>;
};

const Error = ({ sendMessage }: Prop) => {
    return (
        <div className="flex flex-row items-center min-h-[4rem] w-[90%] max-w-lg border border-[#ede9e9] 
        dark:border-[#414141] rounded-xl px-4 py-3 bg-transparent mr-3">
        
        {/* Globe Icon */}
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="w-5 h-5 mr-3 text-gray-900 dark:text-gray-100 flex-shrink-0" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2}
        >
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 
            012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 
            0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>

        {/* Error Text */}
        {/* Note: Using standard font-mono. You can add font-['SpaceMono-Regular'] if configured in tailwind.config.js */}
        <p className="text-sm text-left flex-1 font-mono text-gray-900 dark:text-gray-100">
            Something went wrong. Check your internet connection and try again
        </p>

        {/* Retry Button */}
        <button 
            onClick={sendMessage}
            className="ml-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors flex-shrink-0 
            focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 cursor-pointer"
            aria-label="Retry connection"
        >
            {/* Arrows Rotate / Refresh Icon */}
            <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="w-5 h-5 text-gray-900 dark:text-gray-100" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2}
            >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 
            0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
        </button>

        </div>
    );
};

export default Error;

