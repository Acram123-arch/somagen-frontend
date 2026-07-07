import { useEffect, useState } from 'react';
import { CircleDot } from 'lucide-react';

type Prop = {
    onFinish?: () => void;
    duration?: number;
};

export default function SplashScreen({ onFinish, duration = 2500 }: Prop) {
    const [isFadingOut, setIsFadingOut] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        // requestAnimationFrame ensures the mobile browser paints the initial 
        // DOM state BEFORE triggering the transition, preventing skipped animations.
        const mountFrame = requestAnimationFrame(() => {
            setIsMounted(true);
        });

        // Wait for designated duration before fading out
        const timer = setTimeout(() => {
            setIsFadingOut(true);

            // Wait for the fade-out CSS transition to complete before unmounting
            const unmountTimer = setTimeout(() => {
                if (onFinish) onFinish();
            }, 500); 

            return () => clearTimeout(unmountTimer);
        }, duration);

        return () => {
            cancelAnimationFrame(mountFrame);
            clearTimeout(timer);
        };
    }, [duration, onFinish]);

    return (
        <div
            // Using 100dvh instead of inset-0 prevents mobile address bar jumping
            // transform-gpu forces mobile hardware acceleration
            className={`fixed top-0 left-0 w-full h-[100dvh] z-[200] flex flex-col items-center justify-center bg-white dark:bg-[#09090b] transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] font-sans transform-gpu
            ${isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'}`}
        >
            {/* Background ambient glow - reduced blur slightly for better mobile Safari performance */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] bg-violet-600/10 dark:bg-violet-500/10 blur-[60px] rounded-full pointer-events-none will-change-transform"></div>

            <div 
                // will-change-transform tells the mobile browser to prep the GPU for these specific animations
                className={`relative flex flex-col items-center gap-6 transform-gpu transition-all duration-1000 ease-out will-change-transform
                ${isMounted ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-90'}`}
            >
                {/* Logo Container */}
                <div className="relative flex items-center justify-center">
                    {/* Outer pulsing ring */}
                    <div className="absolute inset-0 bg-violet-500/30 dark:bg-violet-500/20 rounded-3xl animate-ping opacity-75"></div>
                    
                    {/* Inner logo block - adjusted sizing for smaller mobile screens */}
                    <div className="relative bg-gradient-to-tr from-violet-600 to-blue-500 w-20 h-20 md:w-24 md:h-24 rounded-2xl md:rounded-3xl flex items-center justify-center shadow-2xl shadow-violet-500/30">
                        <CircleDot strokeWidth={2.5} className="text-white animate-pulse w-10 h-10 md:w-12 md:h-12" />
                    </div>
                </div>

                {/* Brand Identity */}
                <div className="flex flex-col items-center gap-2 mt-2">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Singularity
                    </h1>
                    <div className="flex items-center gap-2 text-xs md:text-sm font-semibold text-violet-600 dark:text-violet-400 tracking-[0.2em] uppercase mt-1">
                        <span className="w-1.5 h-1.5 bg-violet-600 dark:bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-1.5 h-1.5 bg-violet-600 dark:bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1.5 h-1.5 bg-violet-600 dark:bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                </div>
            </div>
        </div>
    );
}