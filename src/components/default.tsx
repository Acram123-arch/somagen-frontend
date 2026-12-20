import { useState } from 'react';
import { useChatStore, useAuthStore } from './state';
import Phy from '../assets/physics.png';
import Chem from '../assets/chemistry.png';
import Bio from '../assets/biology.png';
import MathsImg from '../assets/mathematics.png';
import Stats from '../assets/statistics.png';
import EconP1 from '../assets/econ_p1.png';
import EconP2 from '../assets/econ_p2.png';
import PE from '../assets/pe.png';
import HistP1 from '../assets/advHist1.png';
import HistP2 from '../assets/advHist2.png';
import { ArrowUpRight, CircleDot, ChevronLeft, ChevronRight } from 'lucide-react';
import Ophy from '../assets/ophy.png';
import OrdMtc from '../assets/ordMtc.png';
import EntP1 from '../assets/entP1.png';
import EntP2 from '../assets/entP2.png';
import OrdBio from '../assets/ordBio.png';
import IslamP1 from '../assets/advIslam1.png';
import IslamP2 from '../assets/advIslam2.png';


type Level = 'A level' | 'O level';
type Category = 'Sciences' | 'Arts';

// `subject` is the value sent to the chat store; `label` is what the user sees.
// `short` is the one-line subtitle shown on mobile; `description` shows from `sm` up.
// `level` and `category` drive the filter chips.
const data: {
    image: string;
    subject: string;
    label: string;
    short: string;
    description: string;
    level: Level;
    category: Category;
    id: number;
}[] = [
    {
        image: Phy,
        subject: 'Physics',
        label: 'Advanced Physics',
        short: 'Motion, energy & electricity',
        description: 'Understand motion, energy and electricity, solve problems, and generate practice questions.',
        level: 'A level',
        category: 'Sciences',
        id: 0
    },
    {
        image: Chem,
        subject: 'Chemistry',
        label: 'Advanced Chemistry',
        short: 'Reactions & structures',
        description: 'Work through reactions and molecular structures, check your answers, or prepare exam-style questions.',
        level: 'A level',
        category: 'Sciences',
        id: 1
    },
    {
        image: Bio,
        subject: 'Biology',
        label: 'Advanced Biology',
        short: 'Ecosystems to anatomy',
        description: 'Explain key concepts, from ecosystems to anatomy, and test your knowledge.',
        level: 'A level',
        category: 'Sciences',
        id: 2
    },
    {
        image: MathsImg,
        subject: 'Mathematics',
        label: 'Advanced Mathematics P1',
        short: 'Algebra to calculus',
        description: 'Step-by-step solutions from algebra to calculus, plus worksheets and revision sets.',
        level: 'A level',
        category: 'Sciences',
        id: 3
    },
    {
        image: Stats,
        subject: 'Mathematics_2',
        label: 'Advanced Mathematics P2',
        short: 'Probability & statistics',
        description: 'From probability to hypothesis testing, with worked examples and practice problems.',
        level: 'A level',
        category: 'Sciences',
        id: 4
    },
    {
        image: EconP1,
        subject: 'economics_1',
        label: 'Economics P1',
        short: 'Demand, supply & markets',
        description: 'Master demand, supply and market structures, with worked examples and exam-style questions.',
        level: 'A level',
        category: 'Arts',
        id: 5
    },
    {
        image: EconP2,
        subject: 'economics_2',
        label: 'Economics P2',
        short: 'Income, trade & policy',
        description: 'Explore national income, trade and policy, with data-response practice and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 6
    },
    {
        image: PE,
        subject: 'physical_education_1',
        label: 'Physical Education P1',
        short: 'Fitness, anatomy & skills',
        description: 'Explore fitness, the human body in movement and sports skills, with exam-style questions and clear explanations.',
        level: 'O level',
        category: 'Sciences',
        id: 7
    },
    {
        image: HistP1,
        subject: 'advanced_history_p1',
        label: 'Advanced History P1',
        short: 'Sources, causes & change',
        description: 'Analyse key events, causes and consequences, and evaluate sources, with essay practice and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 8
    },
    {
        image: HistP2,
        subject: 'advanced_history_p2',
        label: 'Advanced History P2',
        short: 'European states & power',
        description: 'Explore European history, from revolutions and nation-building to war and diplomacy, with essay practice and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 9
    },
    {
        image: Ophy,
        subject: 'olevel_physics',
        label: 'Ordinary Physics',
        short: 'Forces, waves & electricity',
        description: 'Build a solid foundation in forces, energy, waves and electricity, with worked examples and exam-style questions.',
        level: 'O level',
        category: 'Sciences',
        id: 10
    },
    {
        image: OrdMtc,
        subject: 'ordinary_mathematics',
        label: 'Ordinary Mathematics',
        short: 'Algebra, geometry & statistics',
        description: 'Build core skills in algebra, geometry, trigonometry and statistics, with step-by-step solutions and exam-style questions.',
        level: 'O level',
        category: 'Sciences',
        id: 11
    },
    {
        image: EntP1,
        subject: 'entrepreneurship_p1',
        label: 'Entrepreneurship P1',
        short: 'Ideas, startups & enterprise',
        description: 'Explore business ideas, enterprise planning and start-up management, with case studies, exam-style questions and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 12
    },
    {
        image: OrdBio,
        subject: 'ordinary_biology',
        label: 'Ordinary Biology',
        short: 'Cells, organisms & ecosystems',
        description: 'Build a solid foundation in cells, living organisms, human body systems and ecosystems, with clear explanations and exam-style questions.',
        level: 'O level',
        category: 'Sciences',
        id: 13
    },
    {
        image: EntP2,
        subject: 'entrepreneurship_p2',
        label: 'Entrepreneurship P2',
        short: 'Ideas, startups & enterprise',
        description: 'Explore business ideas, enterprise planning and start-up management, with case studies, exam-style questions and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 14
    },
    {
        image: IslamP1,
        subject: 'islam_1',
        label: 'Advanced Islam P1',
        short: 'Quran, Hadith & beliefs',
        description: 'Study the Quran, Hadith and core Islamic beliefs, with essay practice, exam-style questions and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 15
    },
    {
        image: IslamP2,
        subject: 'islam_2',
        label: 'Advanced Islam P2',
        short: 'History, law & thought',
        description: 'Explore Islamic history, jurisprudence and contemporary issues, with essay practice, exam-style questions and clear explanations.',
        level: 'A level',
        category: 'Arts',
        id: 16
    },
    // When you add O level subjects, set `level: 'O level'` and they will show up under that chip.
];

// Filter chips. `test` decides which subjects each chip keeps.
const filters = [
    { key: 'all', label: 'All', test: () => true },
    { key: 'a', label: 'A level', test: (s: (typeof data)[number]) => s.level === 'A level' },
    { key: 'o', label: 'O level', test: (s: (typeof data)[number]) => s.level === 'O level' },
    { key: 'a-sciences', label: 'A level Sciences', test: (s: (typeof data)[number]) => s.level === 'A level' && s.category === 'Sciences' },
    { key: 'o-sciences', label: 'O level Sciences', test: (s: (typeof data)[number]) => s.level === 'O level' && s.category === 'Sciences' },
    { key: 'a-arts', label: 'A level Arts', test: (s: (typeof data)[number]) => s.level === 'A level' && s.category === 'Arts' },
    { key: 'o-arts', label: 'O level Arts', test: (s: (typeof data)[number]) => s.level === 'O level' && s.category === 'Arts' }
];

// Subjects shown per page. 16 fills 8 rows on mobile (2 columns) and 4 rows on large screens (4 columns).
const PAGE_SIZE = 16;

// Banner copy by role. Falls back to the general version when the role is unknown.
const bannerCopy = {
    STUDENT: {
        heading: 'Learn smarter.',
        body: 'Ask anything and get clear explanations, step-by-step solutions and exam practice, any time you need it. Pick a subject to begin.'
    },
    TEACHER: {
        heading: 'Teach faster.',
        body: 'Generate lesson plans,schemes, Exam style items and assessments for your class in minutes. Pick a subject to begin.'
    },
    DEFAULT: {
        heading: 'Learn smarter. Teach faster.',
        body: 'SomaGen is your learning and teaching assistant. Students get clear explanations, step-by-step solutions and exam practice. Teachers get help planning lessons and building assessments. Pick a subject to begin.'
    }
} as const;

// Design tokens (Tailwind arbitrary values):
//   page bg        #F7F6F2 / dark #262624
//   banner bg      #FFFFFF / dark #30302E
//   text           #141413 / dark #FAF9F5
//   muted text     #73726C / dark #B0AEA5
//   card bg        #FFFFFF / dark #30302E   (hover #FAFAF8 / dark #3A3A38)
//   chip bg        #FFFFFF / dark #343432   (hover #F3F2ED / dark #3E3E3C)
//   accent         black (dark: white). The SomaGen logo tile keeps its violet.
//   headings       font-serif

const Subjects = () => {
    const setSubject = useChatStore((state) => state.setSubject);
    const reset = useChatStore((state) => state.reset);
    const [activeFilter, setActiveFilter] = useState('all');
    const [page, setPage] = useState(1);

    // `role` is saved on the user's profile at signup. Cast so this compiles even if
    // your UserData type doesn't list it yet (better: add `role` to UserData).
    const role = useAuthStore((state) => (state.userInfo as { role?: string } | null)?.role);
    const banner = role === 'STUDENT' || role === 'TEACHER' ? bannerCopy[role] : bannerCopy.DEFAULT;

    const currentFilter = filters.find((f) => f.key === activeFilter) ?? filters[0];
    const filteredSubjects = data.filter(currentFilter.test);

    const totalPages = Math.max(1, Math.ceil(filteredSubjects.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const visibleSubjects = filteredSubjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    const goToPage = (next: number) => {
        setPage(Math.min(Math.max(next, 1), totalPages));
        // Bring the user back to the top of the subject list.
        document.getElementById('select-subject')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="h-full flex-1 min-h-0 overflow-y-auto overscroll-contain w-full bg-[#F7F6F2] dark:bg-[#262624] text-[#141413] dark:text-[#FAF9F5] transition-colors duration-200 font-sans antialiased pb-20">

            {/* Header */}
            <header className="max-w-6xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-5 pb-4 lg:pb-3 flex items-center">
                <div className="flex items-center gap-2.5 lg:gap-2">
                    <div className="w-9 h-9 lg:w-7 lg:h-7 bg-violet-600 rounded-xl lg:rounded-lg flex items-center justify-center">
                        <CircleDot className="w-5 h-5 lg:w-4 lg:h-4 text-white" strokeWidth={3} aria-hidden="true" />
                    </div>
                    <span className="text-2xl sm:text-3xl lg:text-xl tracking-tight font-semibold">
                        SomaGen
                    </span>
                </div>
            </header>

            <main className="max-w-6xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Greeting banner: flat Claude-style card, left aligned */}
                <section className="mt-3 mb-6 sm:mt-4 sm:mb-8 lg:mt-2 lg:mb-6">
                    <div className="rounded-2xl bg-white dark:bg-[#30302E] px-5 py-5 sm:px-8 sm:py-7 lg:px-6 lg:py-5">
                        {/* "!" forces size and spacing over any global h1/p rules */}
                        <h1 className="!m-0 !text-[28px] sm:!text-4xl lg:!text-[28px] font-normal tracking-tight !leading-tight font-['Tiempos_Headline','Tiempos_Text',ui-serif,Georgia,Cambria,'Times_New_Roman',serif]">
                            {banner.heading}
                        </h1>
                        <p className="!mt-2 !mb-0 text-sm sm:text-base lg:text-sm leading-relaxed text-[#73726C] dark:text-[#B0AEA5]">
                            {banner.body}
                        </p>
                    </div>
                </section>

                {/* Section label for the filters and subject cards */}
                <h2 id="select-subject" className="!mt-0 !mb-3 !text-left sm:!mb-4 lg:!mb-3 !text-xl sm:!text-2xl lg:!text-lg font-semibold tracking-tight !leading-tight">
                    Select subject
                </h2>

                {/* Filter chips: scroll sideways, scrollbar hidden. The negative margin + padding
                    lets the row bleed to the screen edge while the first chip lines up with the content. */}
                <div
                    role="group"
                    aria-labelledby="select-subject"
                    className="-mx-4 sm:-mx-6 lg:-mx-8 mb-4 sm:mb-6 lg:mb-4 flex gap-2 sm:gap-3 lg:gap-2 overflow-x-auto overscroll-x-contain px-4 sm:px-6 lg:px-8 py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                    {filters.map((f) => {
                        const active = f.key === activeFilter;
                        return (
                            <button
                                key={f.key}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                    setActiveFilter(f.key);
                                    setPage(1);
                                }}
                                className={`shrink-0 whitespace-nowrap rounded-xl lg:rounded-lg px-3.5 py-1.5 sm:px-5 sm:py-2 lg:px-3.5 lg:py-1.5 text-sm sm:text-base lg:text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/50 ${
                                    active
                                        ? 'bg-black text-white dark:bg-white dark:text-black'
                                        : 'bg-white dark:bg-[#343432] text-[#141413] dark:text-[#FAF9F5] hover:bg-[#F3F2ED] dark:hover:bg-[#3E3E3C]'
                                }`}
                            >
                                {f.label}
                            </button>
                        );
                    })}
                </div>

                {/* Subjects grid: 2 columns on mobile, 4 on large screens */}
                {visibleSubjects.length > 0 ? (
                    <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-5 lg:gap-4">
                        {visibleSubjects.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setSubject(item.subject);
                                    reset();
                                }}
                                className="group relative flex flex-col text-left bg-white dark:bg-[#30302E] hover:bg-[#FAFAF8] dark:hover:bg-[#3A3A38] rounded-xl sm:rounded-[28px] lg:rounded-2xl p-1.5 sm:p-3 lg:p-2 hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/50"
                            >
                                {/* Image with arrow badge */}
                                <div className="relative w-full aspect-[16/10] rounded-lg sm:rounded-[20px] lg:rounded-xl overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.label}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-7 h-7 sm:w-10 sm:h-10 lg:w-7 lg:h-7 rounded-full bg-white text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors"
                                    >
                                        <ArrowUpRight
                                            className="w-4 h-4 sm:w-5 sm:h-5 lg:w-3.5 lg:h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                            strokeWidth={2.5}
                                        />
                                    </span>
                                </div>

                                {/* Text */}
                                <div className="px-1.5 pt-2 pb-2 sm:px-2 sm:pt-3 sm:pb-3 lg:px-1.5 lg:pt-2.5 lg:pb-1.5 flex-1">
                                    <h3 className="!text-sm sm:!text-xl lg:!text-[15px] font-bold leading-snug">
                                        {item.label}
                                    </h3>

                                    {/* Mobile: one short line */}
                                    <p className="mt-0.5 text-xs text-[#73726C] dark:text-[#A8A69E] sm:hidden">
                                        {item.short}
                                    </p>

                                    {/* Tablet/desktop: full description */}
                                    <p className="hidden sm:block mt-1.5 lg:mt-1 text-sm lg:text-xs text-[#73726C] dark:text-[#A8A69E] line-clamp-3 leading-relaxed lg:leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Pagination: only shown when there is more than one page */}
                    {totalPages > 1 && (
                        <nav
                            aria-label="Subject pages"
                            className="mt-6 sm:mt-8 lg:mt-6 flex items-center justify-center gap-1.5 sm:gap-2"
                        >
                            <button
                                type="button"
                                onClick={() => goToPage(safePage - 1)}
                                disabled={safePage === 1}
                                aria-label="Previous page"
                                className="w-9 h-9 sm:w-11 sm:h-11 lg:w-9 lg:h-9 rounded-xl lg:rounded-lg flex items-center justify-center bg-white dark:bg-[#343432] hover:bg-[#F3F2ED] dark:hover:bg-[#3E3E3C] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/50"
                            >
                                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => {
                                const current = n === safePage;
                                return (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => goToPage(n)}
                                        aria-label={`Page ${n}`}
                                        aria-current={current ? 'page' : undefined}
                                        className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-9 lg:h-9 rounded-xl lg:rounded-lg text-sm sm:text-base lg:text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/50 ${
                                            current
                                                ? 'bg-black text-white dark:bg-white dark:text-black'
                                                : 'bg-white dark:bg-[#343432] text-[#141413] dark:text-[#FAF9F5] hover:bg-[#F3F2ED] dark:hover:bg-[#3E3E3C]'
                                        }`}
                                    >
                                        {n}
                                    </button>
                                );
                            })}

                            <button
                                type="button"
                                onClick={() => goToPage(safePage + 1)}
                                disabled={safePage === totalPages}
                                aria-label="Next page"
                                className="w-9 h-9 sm:w-11 sm:h-11 lg:w-9 lg:h-9 rounded-xl lg:rounded-lg flex items-center justify-center bg-white dark:bg-[#343432] hover:bg-[#F3F2ED] dark:hover:bg-[#3E3E3C] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/50"
                            >
                                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                            </button>
                        </nav>
                    )}
                    </>
                ) : (
                    <div className="rounded-xl sm:rounded-2xl bg-white dark:bg-[#30302E] px-5 py-8 text-center text-sm sm:text-base lg:text-sm text-[#73726C] dark:text-[#B0AEA5]">
                        No {currentFilter.label} subjects yet. Try another filter.
                    </div>
                )}
            </main>
        </div>
    );
};

export default Subjects;
