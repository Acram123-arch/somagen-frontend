import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from './state';
import { Square, FileText, ArrowUp, Loader2, X, Search, Sparkles, ChevronDown } from 'lucide-react';
import AuthGate from "../components/authSheet";
import { useAuthStore, useTopicStore } from './state';
import FAQ from './faqs';

type Props = {
    input: string;
    setInput: React.Dispatch<React.SetStateAction<string>>;
    // `override` lets the quiz flow send its request directly. setInput is async, so
    // sending right after it would otherwise send the old input.
    sendMessage: (override?: string) => Promise<void>;
    loading: boolean;
    isEmpty: boolean;
}

const complexityOptions = [
    { label: 'Low Complexity', value: 'Low' },
    { label: 'Medium Complexity', value: 'Medium' },
    { label: 'High Complexity', value: 'High' }
];

type RoleKey = 'STUDENT' | 'TEACHER' | 'DEFAULT';

// All role-specific wording lives here. DEFAULT is used when the role is unknown.
const copyByRole: Record<RoleKey, {
    introBefore: string;
    introAfter: string;
    itemButton: string;
    itemPanelTitle: string;
    placeholder: (subject?: string | null) => string;
    whyTitle: string;
    whyBody: string;
}> = {
    STUDENT: {
        introBefore: "I'm here to help you master any topic or answer questions in ",
        introAfter: ". Let's learn together.",
        itemButton: 'Practice Questions',
        itemPanelTitle: 'Configure your practice',
        placeholder: (subject) => `Ask SomaGen about ${subject}...`,
        whyTitle: "Here's why you should give it a try",
        whyBody: "Are you struggling with homework, preparing for exams, or just curious about certain concepts? SomaGen explains things step by step and adapts to how you learn. Get clear explanations, worked examples and exam-style practice whenever you need them."
    },
    TEACHER: {
        introBefore: "I'm here to help you plan lessons and build questions and assessments in ",
        introAfter: ". Let's get your class ready.",
        itemButton: 'Generate Item',
        itemPanelTitle: 'Configure your items',
        placeholder: (subject) => `Ask SomaGen to help you teach ${subject}...`,
        whyTitle: "Here's how SomaGen saves you time",
        whyBody: "Planning lessons and writing assessments takes hours. SomaGen helps you draft lesson notes, generate exam-style questions with score guides, and adjust the difficulty for your class, so you can spend more time teaching."
    },
    DEFAULT: {
        introBefore: "I'm here to help you learn, teach and answer questions in ",
        introAfter: ". Let's get started.",
        itemButton: 'Generate Item',
        itemPanelTitle: 'Configure your item',
        placeholder: (subject) => `Ask SomaGen about ${subject}...`,
        whyTitle: "Here's why you should give it a try",
        whyBody: "Whether you're a student preparing for exams or a teacher planning lessons and assessments, SomaGen gives you clear explanations, step-by-step guidance and exam-style questions whenever you need them."
    }
};

const Welcome = ({ input, setInput, sendMessage, loading }: Props) => {
    const { subject } = useChatStore();
    const { userInfo, fetchUser, user } = useAuthStore();
    const { topics, fetchTopics, loadingTopics } = useTopicStore();

    // Role is saved on the profile at signup. Cast so this compiles even if your
    // UserData type doesn't list it yet (better: add `role` to UserData).
    const role = (userInfo as { role?: string } | null)?.role;
    const roleKey: RoleKey = role === 'STUDENT' || role === 'TEACHER' ? role : 'DEFAULT';
    const copy = copyByRole[roleKey];

    // UI State
    const [showQuizOptions, setShowQuizOptions] = useState(false);
    const [selectedValues, setSelectedValues] = useState<string[]>([]);
    const [extraInfo, setExtraInfo] = useState("");
    const [complexity, setComplexity] = useState("High"); 
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // New state for the custom complexity dropdown
    const [isComplexityDropdownOpen, setIsComplexityDropdownOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    const level = userInfo?.level_of_education || 'O level';

    const dropdownRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const complexityDropdownRef = useRef<HTMLDivElement>(null); // New ref for click-outside

    // fetch user information
    useEffect(() => {
        const unsubscribe = fetchUser();
        return () => unsubscribe();
    }, [fetchUser]);

    // fetch topics
    useEffect(() => {
        if (subject && level) {
            fetchTopics(subject.toLowerCase(), level);
        }
    }, [subject, level, fetchTopics]);

    // Click outside handler for both dropdowns
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
            if (complexityDropdownRef.current && !complexityDropdownRef.current.contains(event.target as Node)) {
                setIsComplexityDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handlers
    const toggleSelection = (value: string) => {
        setSelectedValues((prev) =>
            prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
        );
    };

    const unSelect = (value: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedValues((prev) => prev.filter((item) => item !== value));
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    };

    const handleFocus = () => {
        if (!user) {
            setIsAuthOpen(true);
            textareaRef.current?.blur();
        }
    };

    const onSend = () => {
        if (!input.trim()) return;
        sendMessage();
        if (textareaRef.current) textareaRef.current.style.height = "auto";
    };

    const onSendQuiz = () => {
        // Same gate as the chat box: guests get the sign-in sheet instead of sending
        if (!user) {
            setIsAuthOpen(true);
            return;
        }

        if (selectedValues.length === 0) {
            alert("Please select at least one topic for the quiz.");
            return;
        }

        let request = `Question in topics: [${selectedValues.join(", ")}] in subject: ${subject?.toLowerCase()}. Complexity: ${complexity}`;

        if (extraInfo.trim()) {
            request += `. Focus on: ${extraInfo.trim()}`;
        }

        setInput(request);
        sendMessage(request);
    };

    // Enter in the focus field does the same as clicking Generate
    // (before, it sent whatever was in the main chat box)
    const handleQuizInfo = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            onSendQuiz();
        }
    };

    const filteredData = topics.filter((item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col flex-1 items-center justify-start min-h-full w-full py-8 px-4 sm:px-6 bg-gray-50/50 dark:bg-black/5 transition-colors duration-300 font-sans">

            {/* --- Header Section --- */}
            <div className="w-full max-w-3xl flex flex-col items-center justify-center mb-10 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white mb-3 tracking-tight">
                    Hello, <span className="text-transparent bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 bg-clip-text">
                        {userInfo?.last_name || 'Guest'}
                    </span>! 👋
                </h1>
                <p className="text-base sm:text-lg text-gray-500 dark:text-gray-400 max-w-xl">
                    {copy.introBefore}<strong className="text-gray-800 dark:text-gray-200">{subject}</strong>{copy.introAfter}
                </p>
            </div>

            {/* --- Action Section (Quiz Me) --- */}
            <div className="w-full max-w-3xl flex flex-col items-center mb-8">
                {!showQuizOptions ? (
                    <button
                        onClick={() => setShowQuizOptions(true)}
                        className="flex items-center gap-3 py-3.5 px-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all active:scale-95 group"
                    >
                        <div className="bg-blue-100 dark:bg-blue-500/20 p-2 rounded-lg group-hover:bg-blue-200 dark:group-hover:bg-blue-500/30 transition-colors">
                            <FileText size={20} className="text-blue-600 dark:text-blue-400" strokeWidth={2.5} />
                        </div>
                        <span className="font-semibold text-gray-700 dark:text-gray-200">
                            {copy.itemButton}
                        </span>
                    </button>
                ) : (
                    <div className="w-full bg-white dark:bg-[#1a1a1a] p-5 sm:p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-lg shadow-black/5 animate-in zoom-in-95 duration-200 space-y-5">

                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                                <Sparkles size={18} className="text-violet-500" />
                                {copy.itemPanelTitle}
                            </h3>
                            <button onClick={() => setShowQuizOptions(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Custom Multi-Select Dropdown Container */}
                            <div className="relative" ref={dropdownRef}>
                                <div
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="min-h-[3rem] w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 flex flex-wrap gap-2 items-center justify-between cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                                >
                                    <div className="flex flex-wrap gap-2 flex-1">
                                        {selectedValues.length === 0 && (
                                            <span className="text-gray-400 dark:text-gray-500">Select topics to cover...</span>
                                        )}
                                        {selectedValues.map((val) => {
                                            const item = topics.find((d) => d.value === val);
                                            return (
                                                <span
                                                    key={val}
                                                    className="flex items-center gap-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-lg text-sm font-medium shadow-sm"
                                                >
                                                    {item?.label}
                                                    <button
                                                        onClick={(e) => unSelect(val, e)}
                                                        className="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                                    >
                                                        <X size={14} strokeWidth={3} />
                                                    </button>
                                                </span>
                                            );
                                        })}
                                    </div>
                                    <ChevronDown size={18} className={`text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                {/* Dropdown List */}
                                {isDropdownOpen && (
                                    <div className="absolute z-20 w-full mt-2 bg-white dark:bg-[#1f1f1f] border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden">
                                        <div className="p-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-[#141414] relative">
                                            <Search size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Search topics..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="w-full bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-white pl-9 pr-4 py-2 rounded-lg outline-none border border-gray-200 dark:border-transparent focus:border-violet-400 dark:focus:border-violet-500 transition-colors placeholder-gray-400 text-sm"
                                            />
                                        </div>

                                        {loadingTopics ? (
                                            <div className="flex justify-center p-8">
                                                <Loader2 size={24} className="animate-spin text-violet-600" />
                                            </div>
                                        ) : (
                                            <ul className="max-h-64 overflow-y-auto py-1">
                                                {filteredData.length > 0 ? (
                                                    filteredData.map((item) => {
                                                        const isSelected = selectedValues.includes(item.value);
                                                        return (
                                                            <li
                                                                key={item.value}
                                                                onClick={() => toggleSelection(item.value)}
                                                                className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-sm transition-colors ${
                                                                    isSelected 
                                                                    ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 font-medium' 
                                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2a2a2a]'
                                                                }`}
                                                            >
                                                                <span className="truncate pr-4">{item.label}</span>
                                                                {isSelected && (
                                                                    <div className="h-4 w-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                                        </svg>
                                                                    </div>
                                                                )}
                                                            </li>
                                                        );
                                                    })
                                                ) : (
                                                    <li className="px-4 py-6 text-gray-500 text-center text-sm">No topics found</li>
                                                )}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Options Row: Complexity + Extra Info + Submit Button */}
                            <div className="flex flex-col sm:flex-row gap-3">

                                {/* Custom Complexity Dropdown */}
                                <div className="relative w-full sm:w-44 shrink-0" ref={complexityDropdownRef}>
                                    <div
                                        onClick={() => setIsComplexityDropdownOpen(!isComplexityDropdownOpen)}
                                        className="h-12 w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded-xl px-4 flex items-center justify-between cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                                    >
                                        <span className="text-gray-900 dark:text-white text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                                            {complexityOptions.find(opt => opt.value === complexity)?.label || 'Select Complexity'}
                                        </span>
                                        <ChevronDown size={18} className={`text-gray-400 shrink-0 transition-transform ${isComplexityDropdownOpen ? 'rotate-180' : ''}`} />
                                    </div>

                                    {/* Dropdown List */}
                                    {isComplexityDropdownOpen && (
                                        <div className="absolute z-20 w-full mt-2 bg-white dark:bg-[#1f1f1f] border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden">
                                            <ul className="py-1">
                                                {complexityOptions.map((item) => {
                                                    const isSelected = complexity === item.value;
                                                    return (
                                                        <li
                                                            key={item.value}
                                                            onClick={() => {
                                                                setComplexity(item.value);
                                                                setIsComplexityDropdownOpen(false);
                                                            }}
                                                            className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-sm transition-colors ${
                                                                isSelected 
                                                                ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 font-medium' 
                                                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2a2a2a]'
                                                            }`}
                                                        >
                                                            <span className="truncate pr-4">{item.label}</span>
                                                            {isSelected && (
                                                                <div className="h-4 w-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                                    </svg>
                                                                </div>
                                                            )}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                <input
                                    type="text"
                                    placeholder="Any specific focus? (Optional)"
                                    value={extraInfo}
                                    onChange={(e) => setExtraInfo(e.target.value)}
                                    onKeyDown={handleQuizInfo}
                                    className="w-full sm:flex-1 h-12 bg-gray-50 dark:bg-[#111] text-gray-900 dark:text-white placeholder-gray-400 px-4 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-sm"
                                />
                                <button
                                    onClick={onSendQuiz}
                                    className="w-full sm:w-auto shrink-0 h-12 px-6 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 dark:text-gray-900 text-white rounded-xl font-semibold text-sm transition-colors shadow-sm whitespace-nowrap"
                                >
                                    Generate
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* --- Chat Input Area --- */}
            <div className="w-full max-w-3xl relative group">
                {/* Gradient Border Wrapper */}
                <div className="w-full p-[2px] rounded-3xl bg-gradient-to-r from-blue-500 via-violet-600 to-pink-500 shadow-lg shadow-blue-500/10">
                    <div className="bg-white dark:bg-gray-900 rounded-[calc(1.5rem-2px)] relative flex flex-col">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={handleInput}
                            onFocus={handleFocus}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    onSend();
                                }
                            }}
                            placeholder={copy.placeholder(subject)}
                            className="w-full bg-transparent min-h-[60px] max-h-[200px] py-4 pl-5 pr-16 outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 resize-none rounded-[calc(1.5rem-2px)] overflow-y-auto no-scrollbar"
                            rows={1}
                        />

                        {/* Send Button Absolute positioned */}
                        <button
                            disabled={!input.trim() || loading}
                            onClick={onSend}
                            className={`absolute right-3 bottom-3 h-10 w-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm ${
                                input.trim() && !loading
                                    ? "bg-black text-white dark:bg-white dark:text-black hover:scale-105 active:scale-95"
                                    : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500 cursor-not-allowed"
                            }`}
                        >
                            {loading ? (
                                <Square size={16} fill="currentColor" strokeWidth={3} className="animate-pulse" />
                            ) : (
                                <ArrowUp size={20} strokeWidth={2.5} />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

            {/* --- Extra Information & FAQs --- */}
            <div className="w-full max-w-3xl mt-12 mb-8 bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 sm:p-8 flex flex-col items-center">
                <div className="max-w-2xl text-center space-y-4">
                    <h2 className="font-bold text-xl sm:text-2xl text-gray-800 dark:text-white">
                        {copy.whyTitle}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base leading-relaxed">
                        {copy.whyBody}
                    </p>
                </div>

                <div className="w-full mt-10">
                    <h3 className="text-xs sm:text-sm font-bold text-gray-400 dark:text-gray-500 tracking-wider uppercase mb-6 text-center">
                        SomaGen FAQs - How it works & what you can do
                    </h3>
                    <div className="w-full max-w-2xl mx-auto">
                        <FAQ role={roleKey} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Welcome;
