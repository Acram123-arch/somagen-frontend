import { useEffect, useState } from 'react';

// Shown one after another while the book loads (`at` = seconds waited)
const STAGES = [
    { at: 0, text: 'Opening your book, please wait…' },
    { at: 6, text: 'This one is taking a little longer. Hang on…' },
    { at: 18, text: "If your book still won't open, try again or contact support." },
];

const CYCLE = 17; // seconds: open, three page turns, close
const WIDTHS = [88, 76, 94, 70, 84, 52];

const TURNS = [0, 1, 2];
const turnStart = (k: number) => 24 + k * 22; // % of the cycle

// 4 spreads × 12 lines, each "read" in turn
const lineKeyframes = Array.from({ length: 48 }, (_, i) => {
    const start = 9 + Math.floor(i / 12) * 22 + (i % 12) * 1.2;
    return `@keyframes bl-read-${i} {
        0%, ${start}% { transform: scaleX(0); opacity: 1; }
        ${start + 1.2}%, 91% { transform: scaleX(1); opacity: 1; }
        93%, 100% { transform: scaleX(1); opacity: 0; }
    }`;
}).join('\n');

// Each leaf turns once, and rises above the earlier ones as it lands on the left
const turnKeyframes = TURNS.map((k) => {
    const start = turnStart(k);
    return `@keyframes bl-turn-${k} { 0%, ${start}% { transform: rotateY(0); } ${start + 6}%, 93% { transform: rotateY(-180deg); } 100% { transform: rotateY(0); } }
    @keyframes bl-z-${k} { 0%, ${start + 3}% { z-index: ${10 - k}; } ${start + 3.1}%, 99% { z-index: ${10 + k}; } 99.1%, 100% { z-index: ${10 - k}; } }`;
}).join('\n');

const css = `
.bl-book { position: relative; width: 208px; height: 136px; perspective: 800px; animation: bl-center ${CYCLE}s ease-in-out infinite; }
.bl-half { position: absolute; top: 0; width: 104px; height: 136px; box-sizing: border-box; padding: 20px 14px; display: flex; flex-direction: column; gap: 11px; }
.bl-page { background: #fffdf8; border: 1.5px solid #8a8578; }
.bl-right { left: 104px; border-radius: 0 8px 8px 0; box-shadow: 0 5px 0 -1px #b9b3a4; }
.bl-flip, .bl-leaf { left: 104px; padding: 0; transform-origin: left center; transform-style: preserve-3d; }
.bl-flip { z-index: 1; animation: bl-flip ${CYCLE}s ease-in-out infinite, bl-stack ${CYCLE}s linear infinite; }
.bl-face { position: absolute; inset: 0; box-sizing: border-box; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.bl-cover { background: #1f4d45; border-radius: 0 8px 8px 0; box-shadow: inset 8px 0 0 #163a34; }
.bl-front { border-radius: 0 8px 8px 0; }
.bl-front, .bl-inside { padding: 20px 14px; display: flex; flex-direction: column; gap: 11px; }
.bl-inside { transform: rotateY(180deg); border-radius: 8px 0 0 8px; box-shadow: 0 5px 0 -1px #b9b3a4; }
.bl-line { height: 4px; border-radius: 2px; background: #ddd8cb; overflow: hidden; }
.bl-line i { display: block; height: 100%; background: #c48a1a; transform-origin: left; transform: scaleX(0); }
.dark .bl-page { background: #232326; border-color: #6b6b72; }
.dark .bl-line { background: #3d3d43; }
.dark .bl-line i { background: #e0a83a; }
@keyframes bl-flip { 0%, 2% { transform: rotateY(0); } 8%, 93% { transform: rotateY(-180deg); } 100% { transform: rotateY(0); } }
@keyframes bl-stack { 0%, 5% { z-index: 30; } 5.1%, 96.5% { z-index: 1; } 96.6%, 100% { z-index: 30; } }
@keyframes bl-center { 0%, 2% { transform: translateX(-52px); } 8%, 93% { transform: translateX(0); } 100% { transform: translateX(-52px); } }
${turnKeyframes}
${lineKeyframes}
@media (prefers-reduced-motion: reduce) {
    .bl-book, .bl-flip, .bl-leaf, .bl-line i { animation: none !important; }
    .bl-leaf { transform: none !important; }
    .bl-flip { transform: rotateY(-180deg); }
    .bl-line i { transform: scaleX(1); }
}
`;

const Lines = ({ offset }: { offset: number }) => (
    <>
        {WIDTHS.map((width, i) => (
            <div key={i} className="bl-line" style={{ width: `${width}%` }}>
                <i style={{ animation: `bl-read-${offset + i} ${CYCLE}s linear infinite` }} />
            </div>
        ))}
    </>
);

const BookOpeningLoader = () => {
    const [stage, setStage] = useState(0);

    useEffect(() => {
        const timers = STAGES.slice(1).map((s, i) => window.setTimeout(() => setStage(i + 1), s.at * 1000));
        return () => timers.forEach(window.clearTimeout);
    }, []);

    return (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-8 px-6 text-center bg-[#F7F6F2] dark:bg-[#121214]">
            <style>{css}</style>

            <div className="bl-book" aria-hidden="true">
                {/* Last right-hand page, revealed by the third turn */}
                <div className="bl-half bl-page bl-right">
                    <Lines offset={42} />
                </div>
                {/* The three turning pages */}
                {TURNS.map((k) => (
                    <div
                        key={k}
                        className="bl-half bl-leaf"
                        style={{
                            zIndex: 10 - k,
                            animation: `bl-turn-${k} ${CYCLE}s ease-in-out infinite, bl-z-${k} ${CYCLE}s linear infinite`,
                        }}
                    >
                        <div className="bl-face bl-page bl-front">
                            <Lines offset={6 + k * 12} />
                        </div>
                        <div className="bl-face bl-page bl-inside">
                            <Lines offset={12 + k * 12} />
                        </div>
                    </div>
                ))}
                <div className="bl-half bl-flip">
                    <div className="bl-face bl-cover" />
                    <div className="bl-face bl-page bl-inside">
                        <Lines offset={0} />
                    </div>
                </div>
            </div>

            <p role="status" className="max-w-xs min-h-[3rem] text-[15px] leading-6 text-gray-600 dark:text-gray-400">
                {STAGES[stage].text}
            </p>

            {stage === STAGES.length - 1 && (
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="h-10 px-5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-[14px] font-medium"
                >
                    Try again
                </button>
            )}
        </div>
    );
};

export default BookOpeningLoader;
