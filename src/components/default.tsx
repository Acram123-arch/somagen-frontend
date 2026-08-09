import { useChatStore } from './state'; // Assuming your store works in React
import Phy from '../assets/physics.png';
import Chem from '../assets/chemistry.png';
import Bio from '../assets/biology.png';
import Math from '../assets/mathematics.png';
import Stats from '../assets/statistics.png';
import { ArrowRight, Sparkles, CircleDot } from 'lucide-react';

const data = [
    {
        image: Phy,
        subject: 'Physics',
        description: "From mastering Newton's laws of motion to tackling complex thermodynamics.",
        color: 'from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20',
        id: 0
    },
    {
        image: Chem,
        subject: 'Chemistry',
        description: 'Need help understanding chemical reactions, molecular structures, or preparing for an exam?',
        color: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20',
        id: 1
    },
    {
        image: Bio,
        subject: 'Biology',
        description: 'Struggling with evolution, ecosystems, or anatomy? Master key concepts with clear explanations.',
        color: 'from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20',
        id: 2
    },
    {
        image: Math,
        subject: 'Mathematics',
        description: 'From algebra to calculus, get step-by-step guidance and solutions to conquer your math challenges.',
        color: 'from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20',
        id: 3
    },
    {
        image: Stats,
        subject:'Mathematics_2',
        description: 'From probability to hypothesis testing, get clear explanations and practice problems to build your stats skills.',
        color: 'from-cyan-500/10 to-blue-500/10 dark:from-cyan-500/20 dark:to-blue-500/20',
        id: 4
    }
];

const Subjects = () => {
    const setSubject = useChatStore((state) => state.setSubject);
    const reset = useChatStore((state) => state.reset);

    return (
        <div className="min-h-screen w-full bg-gray-50/50 dark:bg-[#09090b] transition-colors duration-300 font-sans pb-16">
            
            {/* Header Section */}
            <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-violet-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
                        <CircleDot className="w-5 h-5 text-white" strokeWidth={3}/>
                    </div>
                    <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                        Singularity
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
                            Singularity AI Available 24/7
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                            Learning That Sticks
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base leading-relaxed">
                            Don't wait around for class hours. Connect instantly with an interactive mentor configured to help you crush your exams. Select a domain below to begin.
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
                                    alt={item.subject}
                                    className="w-[90%] h-[90%] object-cover rounded-lg shadow-sm group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>

                            {/* Content Block */}
                            <div className="flex-1 flex flex-col justify-between px-1 pb-2">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                                            {item.subject}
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