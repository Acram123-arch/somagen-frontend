import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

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
    // Index of the open item. 0 = first item open by default.
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const roleKey: RoleKey = role === 'STUDENT' || role === 'TEACHER' ? role : 'DEFAULT';
    const faqs = faqsByRole[roleKey];

    const handleToggle = (id: number) => {
        setOpenIndex((prev) => (prev === id ? null : id));
    };

    // Quiet list: no wrapper background, no glow, no heading (Welcome already
    // renders the "SomaGen FAQs" label). Items are separated by hairlines,
    // matching the border-black/5 dividers used on the Welcome page.
    // Text uses text-[15px] sm:text-xs to balance mobile readability with desktop density.
    return (
        <div className="w-full divide-y divide-black/5 dark:divide-white/10 border-y border-black/5 dark:border-white/10">
            {faqs.map((item) => {
                const isOpen = openIndex === item.id;
                const panelId = `faq-panel-${item.id}`;

                return (
                    <div key={item.id}>
                        <button
                            onClick={() => handleToggle(item.id)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="flex items-center justify-between gap-3 w-full py-2.5 text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40"
                        >
                            <span className="text-[15px] sm:text-xs font-medium text-gray-900 dark:text-gray-100">
                                {item.question}
                            </span>
                            <ChevronDown
                                size={14}
                                className={`shrink-0 text-gray-400 transition-transform duration-200 ${
                                    isOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {/* Grid-rows trick animates height without a fixed max-height */}
                        <div
                            id={panelId}
                            className={`grid transition-all duration-200 ease-in-out ${
                                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                            }`}
                        >
                            <div className="overflow-hidden">
                                <p className="pb-2.5 pr-6 text-[15px] sm:text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                    {item.answer}
                                </p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
