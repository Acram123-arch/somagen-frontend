import { useChatStore, useAuthStore } from './state';
import Phy from '../assets/physics.png';
import Chem from '../assets/chemistry.png';
import Bio from '../assets/biology.png';
import MathsImg from '../assets/mathematics.png';
import Stats from '../assets/statistics.png';
import EconP1 from '../assets/econ_p1.png';
import EconP2 from '../assets/econ_p2.png';
import { ArrowUpRight, CircleDot } from 'lucide-react';

// `subject` is the value sent to the chat store; `label` is what the user sees.
// `short` is the one-line subtitle shown on mobile; `description` shows from `sm` up.
const data = [
    {
        image: Phy,
        subject: 'Physics',
        label: 'Physics',
        short: 'Motion, energy & electricity',
        description: 'Understand motion, energy and electricity, solve problems, and generate practice questions.',
        id: 0
    },
    {
        image: Chem,
        subject: 'Chemistry',
        label: 'Chemistry',
        short: 'Reactions & structures',
        description: 'Work through reactions and molecular structures, check your answers, or prepare exam-style questions.',
        id: 1
    },
    {
        image: Bio,
        subject: 'Biology',
        label: 'Biology',
        short: 'Ecosystems to anatomy',
        description: 'Explain key concepts, from ecosystems to anatomy, and test your knowledge.',
        id: 2
    },
    {
        image: MathsImg,
        subject: 'Mathematics',
        label: 'Mathematics P1',
        short: 'Algebra to calculus',
        description: 'Step-by-step solutions from algebra to calculus, plus worksheets and revision sets.',
        id: 3
    },
    {
        image: Stats,
        subject: 'Mathematics_2',
        label: 'Mathematics P2',
        short: 'Probability & statistics',
        description: 'From probability to hypothesis testing, with worked examples and practice problems.',
        id: 4
    },
    {
        image: EconP1,
        subject: 'economics_1',
        label: 'Economics P1',
        short: 'Demand, supply & markets',
        description: 'Master demand, supply and market structures, with worked examples and exam-style questions.',
        id: 5
    },
    {
        image: EconP2,
        subject: 'economics_2',
        label: 'Economics P2',
        short: 'Income, trade & policy',
        description: 'Explore national income, trade and policy, with data-response practice and clear explanations.',
        id: 6
    }
];

// Banner copy by role. Falls back to the general version when the role is unknown.
const bannerCopy = {
    STUDENT: {
        heading: 'Learn smarter.',
        body: 'Ask anything and get clear explanations, step-by-step solutions and exam practice, any time you need it. Pick a subject to begin.'
    },
    TEACHER: {
        heading: 'Teach faster.',
        body: 'Generate lesson notes, practice questions and assessments for your class in minutes. Pick a subject to begin.'
    },
    DEFAULT: {
        heading: 'Learn smarter. Teach faster.',
        body: 'SomaGen is your learning and teaching assistant. Students get clear explanations, step-by-step solutions and exam practice. Teachers get help planning lessons and building assessments. Pick a subject to begin.'
    }
} as const;

// Claude-style tokens (Tailwind arbitrary values):
//   page bg        #FAF9F5 / dark #262624
//   card bg        #FFFFFF / dark #30302E
//   text           #141413 / dark #FAF9F5
//   muted text     #73726C / dark #A8A69E
//   badge          violet-900 on violet-100
//const serif = "font-['Tiempos_Headline','Tiempos_Text',ui-serif,Georgia,Cambria,'Times_New_Roman',serif]";

const Subjects = () => {
    const setSubject = useChatStore((state) => state.setSubject);
    const reset = useChatStore((state) => state.reset);

    // `role` is saved on the user's profile at signup. Cast so this compiles even if
    // your UserData type doesn't list it yet (better: add `role` to UserData).
    const role = useAuthStore((state) => (state.userInfo as { role?: string } | null)?.role);
    const banner = role === 'STUDENT' || role === 'TEACHER' ? bannerCopy[role] : bannerCopy.DEFAULT;

    return (
        <div className="h-full flex-1 min-h-0 overflow-y-auto overscroll-contain w-full bg-[#FAF9F5] dark:bg-[#262624] text-[#141413] dark:text-[#FAF9F5] transition-colors duration-200 font-sans antialiased pb-20">

            {/* Header */}
            <header className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 flex items-center">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center">
                        <CircleDot className="w-5 h-5 text-white" strokeWidth={3} aria-hidden="true" />
                    </div>
                    <span className="text-2xl sm:text-3xl tracking-tight font-semibold">
                        SomaGen
                    </span>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Greeting banner: card, left aligned */}
                <section className="mt-6 mb-10 sm:mt-10 sm:mb-14">
                    <div className="relative overflow-hidden rounded-[28px] bg-white dark:bg-[#30302E] border border-black/5 dark:border-white/10 shadow-sm px-6 py-8 sm:px-12 sm:py-14">
                        {/* Soft decorative glows */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-violet-200/60 dark:bg-violet-500/15 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-32 right-1/4 w-64 h-64 rounded-full bg-violet-100/70 dark:bg-violet-400/10 blur-3xl"
                        />

                        <div className="relative max-w-2xl text-left">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-900 dark:text-violet-200 px-3 py-1 text-xs sm:text-sm font-medium">
                                <CircleDot className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                                {role === 'TEACHER' ? 'For teachers' : role === 'STUDENT' ? 'For students' : 'Learning & teaching'}
                            </span>

                            {/* "!" forces the size over any global h1 rule */}
                            <h1 className="mt-4 !text-3xl sm:!text-5xl font-normal tracking-tight leading-tight">
                                {banner.heading}
                            </h1>

                            <p className="mt-4 text-sm sm:text-lg leading-relaxed text-[#73726C] dark:text-[#A8A69E]">
                                {banner.body}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Subjects grid: 2 columns on mobile, 4 on large screens */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                    {data.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setSubject(item.subject);
                                reset();
                            }}
                            className="group relative flex flex-col text-left bg-white dark:bg-[#30302E] rounded-[28px] p-2 sm:p-3 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
                        >
                            {/* Image with arrow badge */}
                            <div className="relative w-full aspect-[16/10] rounded-[20px] overflow-hidden">
                                <img
                                    src={item.image}
                                    alt={item.label}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <span
                                    aria-hidden="true"
                                    className="absolute top-2 right-2 w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-violet-900 bg-violet-100/90 flex items-center justify-center text-violet-900 group-hover:bg-violet-900 group-hover:text-white transition-colors"
                                >
                                    <ArrowUpRight
                                        className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                        strokeWidth={2.5}
                                    />
                                </span>
                            </div>

                            {/* Text */}
                            <div className="px-2 pt-3 pb-3 flex-1">
                                <h3 className="!text-base sm:!text-xl font-bold leading-snug">
                                    {item.label}
                                </h3>

                                {/* Mobile: one short line */}
                                <p className="mt-1 text-xs text-[#73726C] dark:text-[#A8A69E] sm:hidden">
                                    {item.short}
                                </p>

                                {/* Tablet/desktop: full description */}
                                <p className="hidden sm:block mt-1.5 text-sm text-[#73726C] dark:text-[#A8A69E] line-clamp-3 leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default Subjects;
