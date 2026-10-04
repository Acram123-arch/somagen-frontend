import { useChatStore, useAuthStore } from './state';
import Phy from '../assets/physics.png';
import Chem from '../assets/chemistry.png';
import Bio from '../assets/biology.png';
import MathsImg from '../assets/mathematics.png';
import Stats from '../assets/statistics.png';
import { ArrowRight, Sparkles, CircleDot } from 'lucide-react';

// `subject` is the value sent to the chat store; `label` is what the user sees.
const data = [
    {
        image: Phy,
        subject: 'Physics',
        label: 'Physics',
        description: 'Understand motion, energy and electricity, solve problems, and generate practice questions.',
        color: 'from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20',
        id: 0
    },
    {
        image: Chem,
        subject: 'Chemistry',
        label: 'Chemistry',
        description: 'Work through reactions and molecular structures, check your answers, or prepare exam-style questions.',
        color: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20',
        id: 1
    },
    {
        image: Bio,
        subject: 'Biology',
        label: 'Biology',
        description: 'Explain key concepts, from ecosystems to anatomy, and test your knowledge.',
        color: 'from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20',
        id: 2
    },
    {
        image: MathsImg,
        subject: 'Mathematics',
        label: 'Mathematics',
        description: 'Step-by-step solutions from algebra to calculus, plus worksheets and revision sets.',
        color: 'from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20',
        id: 3
    },
    {
        image: Stats,
        subject: 'Mathematics_2',
        label: 'Statistics',
        description: 'From probability to hypothesis testing, with worked examples and practice problems.',
        color: 'from-cyan-500/10 to-blue-500/10 dark:from-cyan-500/20 dark:to-blue-500/20',
        id: 4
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
        body: 'SomaGen is your AI learning and teaching assistant. Students get clear explanations, step-by-step solutions and exam practice. Teachers get help planning lessons and building assessments. Pick a subject to begin.'
    }
} as const;

const Subjects = () => {
    const setSubject = useChatStore((state) => state.setSubject);
    const reset = useChatStore((state) => state.reset);

    // `role` is saved on the user's profile at signup. Cast so this compiles even if
    // your UserData type doesn't list it yet (better: add `role` to UserData).
    const role = useAuthStore((state) => (state.userInfo as { role?: string } | null)?.role);
    const banner = role === 'STUDENT' || role === 'TEACHER' ? bannerCopy[role] : bannerCopy.DEFAULT;

    return (
        <div className="min-h-screen w-full bg-gray-50/50 dark:bg-[#09090b] transition-colors duration-300 font-sans pb-16">

            {/* Header Section */}
            <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-violet-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
                        <CircleDot className="w-5 h-5 text-white" strokeWidth={3}/>
                    </div>
                    <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                        SomaGen
                    </span>
                </div>
            </header>

            {/* Main Wrapper for Layout Constraints */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

                {/* Banner Card */}
                <div className="relative overflow-hidden bg-white dark:bg-[#121214] border border-gray-200/60 dark:border-gray-800/60 p-6 sm:p-8 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-semibold px-2.5 py-1 rounded-md mb-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            Available 24/7
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                            {banner.heading}
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base leading-relaxed">
                            {banner.body}
                        </p>
                    </div>
                </div>

                {/* Subjects Responsive Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {data.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setSubject(item.subject);
                                reset();
                            }}
                            className="group relative flex flex-col bg-white dark:bg-[#121214] rounded-2xl border border-gray-200/60 dark:border-gray-800/60 p-3 shadow-sm hover:shadow-xl hover:border-violet-500/40 dark:hover:border-violet-500/40 hover:-translate-y-1 transition-all duration-300 text-left focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                        >
                            {/* Dynamic colored backdrop layer behind images */}
                            <div className={`w-full aspect-[4/3] rounded-xl overflow-hidden relative bg-gradient-to-br ${item.color} mb-4 flex items-center justify-center`}>
                                <img
                                    src={item.image}
                                    alt={item.label}
                                    className="w-[90%] h-[90%] object-cover rounded-lg shadow-sm group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>

                            {/* Content Block */}
                            <div className="flex-1 flex flex-col justify-between px-1 pb-2">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                            {item.label}
                                        </h3>
                                        <div className="w-7 h-7 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex items-center justify-center text-gray-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 group-hover:bg-violet-50 dark:group-hover:bg-violet-500/10 group-hover:border-transparent transition-all">
                                            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                                        </div>
                                    </div>
                                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default Subjects;
