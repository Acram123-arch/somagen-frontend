import { useEffect, useState } from 'react';

type Prop = {
    onFinish?: () => void;
    duration?: number;
};

// Logo animation: logo pops in, ring draws clockwise, dot appears, ripples expand, name fades up
const splashCss = `
.sg-logo { animation: sg-pop .45s cubic-bezier(.3,1.5,.5,1) both; }
.sg-arc { stroke-dasharray: 100; animation: sg-draw .65s .15s cubic-bezier(.4,0,.2,1) both; }
.sg-dot { transform-box: fill-box; transform-origin: center; animation: sg-dot .3s .65s cubic-bezier(.3,1.8,.5,1) both; }
.sg-ripple { animation: sg-ripple 1.1s .65s ease-out both; }
.sg-name { animation: sg-up .5s 1s ease-out both; }
@keyframes sg-pop { from { transform: scale(.6); opacity: 0; } }
@keyframes sg-draw { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes sg-dot { from { transform: scale(0); } }
@keyframes sg-ripple { 0% { transform: scale(.9); opacity: 0; } 10% { opacity: .6; } 100% { transform: scale(2.2); opacity: 0; } }
@keyframes sg-up { from { transform: translateY(8px); opacity: 0; } }
`;

export default function SplashScreen({ onFinish, duration = 2500 }: Prop) {
    const [isFadingOut, setIsFadingOut] = useState(false);

    useEffect(() => {
        const fadeTimer = setTimeout(() => setIsFadingOut(true), duration);
        // 500ms matches the fade-out transition
        const finishTimer = setTimeout(() => onFinish?.(), duration + 500);

        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(finishTimer);
        };
    }, [duration, onFinish]);

    return (
        <div
            className={`fixed top-0 left-0 w-full h-[100dvh] z-[200] flex flex-col items-center justify-center overflow-hidden bg-white dark:bg-[#09090b] font-sans transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
            }`}
        >
            <style>{splashCss}</style>

            <div className="relative w-10 h-10 md:w-12 md:h-12">
                <span className="sg-ripple absolute inset-0 rounded-full border border-violet-500 dark:border-white" />
                <span className="sg-ripple absolute inset-0 rounded-full border border-violet-500 dark:border-white" style={{ animationDelay: '.9s' }} />

                <svg viewBox="22 22 56 56" className="sg-logo relative w-full h-full" aria-hidden="true">
                    <defs>
                        {/* Violet gradient in light mode; both stops turn white in dark mode */}
                        <linearGradient id="sg-gradient" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#7c22f8" className="dark:[stop-color:#ffffff]" />
                            <stop offset="1" stopColor="#5a78f8" className="dark:[stop-color:#ffffff]" />
                        </linearGradient>
                    </defs>
                    <circle className="sg-arc" cx="50" cy="50" r="22" fill="none" stroke="url(#sg-gradient)" strokeWidth="7" pathLength={100} transform="rotate(-90 50 50)" />
                    <circle className="sg-dot" cx="50" cy="50" r="9" fill="url(#sg-gradient)" />
                </svg>
            </div>

            {/* "!" forces the size over any global h1 rule */}
            <h1 className="sg-name mt-3 !text-lg md:!text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                SomaGen
            </h1>
        </div>
    );
}
