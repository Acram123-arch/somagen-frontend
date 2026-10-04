import { useState } from 'react';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';

type RoleKey = 'STUDENT' | 'TEACHER' | 'DEFAULT';

type FaqItem = { id: number; question: string; answer: string };

const faqsByRole: Record<RoleKey, FaqItem[]> = {
    STUDENT: [
        {
            id: 0,
            question: "What can SomaGen help me with?",
            answer: "It guides you step by step through problems, explains concepts in plain language, and gives practice items so you learn the process, not just the final answer."
        },
        {
            id: 1,
            question: "Will it show the steps or cite resources?",
            answer: "Yes, it breaks down the problem into manageable steps and can provide links to relevant resources if needed."
        },
        {
            id: 2,
            question: "Is it okay to use this for homework?",
            answer: "Absolutely! It's designed to help you understand your homework better, not just give you the answers."
        },
        {
            id: 3,
            question: "Can it give me exam-style practice questions?",
            answer: "Yes. Use Practice Questions to pick your topics and difficulty. It can provide scenario items as required by UNEB, with score guides so you can check your answers."
        }
    ],
    TEACHER: [
        {
            id: 0,
            question: "What can SomaGen help me with?",
            answer: "It helps you plan lessons, explain topics in plain language for your class, and create practice questions and assessments, so you spend less time preparing."
        },
        {
            id: 1,
            question: "Can it generate assessment items?",
            answer: "Yes. Choose a subject, pick the topics, and SomaGen generates exam-style items. It can provide scenario items as required by UNEB, with score guides."
        },
        {
            id: 2,
            question: "Can I adjust the difficulty?",
            answer: "Yes. Choose Low, Medium or High complexity when generating items, and add a specific focus if you want to target a particular area."
        },
        {
            id: 3,
            question: "Should I check the output before using it in class?",
            answer: "Yes. SomaGen saves you time, but it doesn't replace your judgement. Review questions and score guides against your syllabus before giving them to learners."
        }
    ],
    DEFAULT: [
        {
            id: 0,
            question: "What can SomaGen help me with?",
            answer: "Students get step-by-step help, plain-language explanations and practice questions. Teachers get help planning lessons and creating questions and assessments."
        },
        {
            id: 1,
            question: "Will it show the steps or cite resources?",
            answer: "Yes, it breaks down the problem into manageable steps and can provide links to relevant resources if needed."
        },
        {
            id: 2,
            question: "Is it okay to use this for homework?",
            answer: "Absolutely! It's designed to help you understand your homework better, not just give you the answers."
        },
        {
            id: 3,
            question: "Can it provide standard scenario items?",
            answer: "Yes, it can provide scenario items as required by UNEB and score guides."
        }
    ]
};

export default function FAQ({ role }: { role?: string }) {
    // Store the index of the currently open dropdown. 
    // Set to 0 so the first item is open by default.
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const roleKey: RoleKey = role === 'STUDENT' || role === 'TEACHER' ? role : 'DEFAULT';
    const faqs = faqsByRole[roleKey];

    const handleToggle = (id: number) => {
        // If clicking the already open item, close it (set to null). Otherwise, open the clicked item.
        setOpenIndex((prev) => (prev === id ? null : id));
    };

    return (
        <div className="w-full flex justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-[#09090b] font-sans">
            <div className="w-full max-w-3xl flex flex-col gap-4 relative">

                {/* Background Ambient Glow (Optional, matches premium brand style) */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-violet-600/10 dark:bg-violet-500/10 blur-[80px] rounded-full pointer-events-none"></div>

                {/* Header Context */}
                <div className="flex items-center gap-3 mb-4 px-2">
                    <div className="p-2 bg-violet-100 dark:bg-violet-500/10 rounded-xl">
                        <MessageCircleQuestion className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                        Frequently Asked Questions
                    </h2>
                </div>

                {/* FAQ List */}
                <div className="flex flex-col gap-3 relative z-10">
                    {faqs.map((item) => {
                        const isOpen = openIndex === item.id;

                        return (
                            <div 
                                key={item.id} 
                                className={`flex flex-col w-full bg-white dark:bg-[#121214] rounded-2xl transition-all duration-300 ease-out border overflow-hidden
                                ${isOpen 
                                    ? 'border-violet-500 shadow-md shadow-violet-500/10 dark:shadow-none' 
                                    : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10 shadow-sm'
                                }`}
                            >
                                {/* Dropdown Header */}
                                <button
                                    onClick={() => handleToggle(item.id)}
                                    className={`flex items-center justify-between w-full px-5 py-4 sm:px-6 sm:py-5 transition-colors duration-300 focus:outline-none
                                    ${isOpen ? 'bg-violet-50/50 dark:bg-violet-500/5' : 'bg-transparent'}`}
                                >
                                    <span className="text-left font-semibold text-gray-900 dark:text-white text-base sm:text-lg pr-4 tracking-tight">
                                        {item.question}
                                    </span>

                                    {/* Chevron Icon Container */}
                                    <div className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors duration-300 
                                        ${isOpen ? 'bg-violet-100 dark:bg-violet-500/20' : 'bg-gray-100 dark:bg-white/5'}`}
                                    >
                                        <ChevronDown 
                                            className={`w-5 h-5 transition-transform duration-300 ease-in-out ${
                                                isOpen ? 'rotate-180 text-violet-600 dark:text-violet-400' : 'text-gray-500 dark:text-gray-400 rotate-0'
                                            }`} 
                                        />
                                    </div>
                                </button>

                                {/* Dropdown Body / Answer */}
                                {/* Using CSS Grid for a smooth and dynamic height transition without hardcoding max-height */}
                                <div
                                    className={`grid transition-all duration-300 ease-in-out ${
                                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 text-gray-600 dark:text-gray-400 text-sm sm:text-base leading-relaxed">
                                            {item.answer}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
