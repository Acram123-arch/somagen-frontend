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
const data = [
    {
        image: Phy,
        subject: 'Physics',
        label: 'Physics',
        description: 'Understand motion, energy and electricity, solve problems, and generate practice questions.',
        id: 0
    },
    {
        image: Chem,
        subject: 'Chemistry',
        label: 'Chemistry',
        description: 'Work through reactions and molecular structures, check your answers, or prepare exam-style questions.',
        id: 1
    },
    {
        image: Bio,
        subject: 'Biology',
        label: 'Biology',
        description: 'Explain key concepts, from ecosystems to anatomy, and test your knowledge.',
        id: 2
    },
    {
        image: MathsImg,
        subject: 'Mathematics',
        label: 'Mathematics P1',
        description: 'Step-by-step solutions from algebra to calculus, plus worksheets and revision sets.',
        id: 3
    },
    {
        image: Stats,
        subject: 'Mathematics_2',
        label: 'Mathematics P2',
        description: 'From probability to hypothesis testing, with worked examples and practice problems.',
        id: 4
    },
    {
        image: EconP1,
        subject: 'economics_p1',
        label: 'Economics P1',
        description: 'Master demand, supply and market structures, with worked examples and exam-style questions.',
        id: 5
    },
    {
        image: EconP2,
        subject: 'economics_p2',
        label: 'Economics P2',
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
//   border         #E8E6DC / dark #3E3E3B  (hover: #D1CFC5 / #55554F)
//   text           #141413 / dark #FAF9F5
//   muted text     #73726C / dark #A8A69E
//   accent         #D97757 (hover/ring #C6613F)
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

                {/* Greeting: centered, serif, no card chrome */}
                <section className="text-center max-w-2xl mx-auto pt-10 pb-12 sm:pt-14 sm:pb-16">
                    {/* "!" forces the size over any global h1 rule */}
                    <h1 className="!text-3xl sm:!text-5xl font-normal tracking-tight leading-tight">
                        {banner.heading}
                    </h1>
                    <p className="mt-4 text-sm sm:text-lg leading-relaxed text-[#73726C] dark:text-[#A8A69E]">
                        {banner.body}
                    </p>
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
                            className="group flex flex-col text-left bg-white dark:bg-[#30302E] rounded-2xl border border-[#E8E6DC] dark:border-[#3E3E3B] p-2 sm:p-3 hover:border-[#D1CFC5] dark:hover:border-[#55554F] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97757]/60"
                        >
                            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden flex items-center justify-center">
                                <img
                                    src={item.image}
                                    alt={item.label}
                                    className="w-[88%] h-[88%] object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>

                            <div className="px-1 sm:px-2 pt-3 sm:pt-4 pb-2 flex-1">
                                <div className="flex items-center justify-between gap-2 sm:gap-3">
                                    <h3 className="!text-base sm:!text-xl font-semibold">
                                        {item.label}
                                    </h3>
                                    <ArrowUpRight
                                        className="w-4 h-4 shrink-0 text-[#73726C] dark:text-[#A8A69E] group-hover:text-[#C6613F] dark:group-hover:text-[#D97757] transition-colors"
                                        aria-hidden="true"
                                    />
                                </div>
                                <p className="mt-1.5 text-xs sm:text-sm text-[#73726C] dark:text-[#A8A69E] line-clamp-3 leading-relaxed">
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
