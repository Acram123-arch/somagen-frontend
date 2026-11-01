const Loading = () => {
    // Array to map through for the three dots
    const dots = [0, 300, 600];

    return (
        <div className="flex flex-row items-center justify-start h-4 mr-4 space-x-0.5 sm:space-x-1">
            {dots.map((delay, index) => (
                <div
                    key={index}
                    style={{ animationDelay: `${delay}ms` }}
                    className="w-1 h-1 sm:w-2 sm:h-2 rounded-full bg-gray-900 dark:bg-gray-100 animate-bounce"
                />
            ))}
        </div>
    );
};

export default Loading;