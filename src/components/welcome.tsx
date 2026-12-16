import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from './state';
// Square and ArrowUp removed: only the hidden "Ask a question" section used them.
// Add them back to this import when you restore that section.
import { FileText, Loader2, X, Search, Sparkles, ChevronDown, CircleDot, Check, BookOpen, Layers, CalendarDays, ClipboardList } from 'lucide-react';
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

// Same font as assistant replies, used for the greeting (like Claude's serif headline)
//const HEADLINE_FONT = '"Times New Roman", Times, serif';

// --- FOOTER CONFIG ---
const COMPANY_NAME = "LeNet Tech Labs";
const SUPPORT_EMAIL = "acramkagimu@gmail.com";
const SUPPORT_WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029VbCwVyT1CYoYIi8usW1R";
// TODO: replace "#" with your real Terms and Privacy pages
const TERMS_URL = "/terms";
const PRIVACY_URL = "/privacy";

// const complexityOptions = [
//     { label: 'Low Complexity', value: 'Low' },
//     { label: 'Medium Complexity', value: 'Medium' },
//     //{ label: 'High Complexity', value: 'High' }
// ];

// Upcoming tools shown as disabled "Soon" cards in the Tools section.
// When one is ready, remove it from here and add a real card next to Generate Item.
const upcomingToolsByRole: Record<'STUDENT' | 'TEACHER' | 'DEFAULT', { id: string; label: string; icon: typeof BookOpen }[]> = {
    STUDENT: [
        { id: 'study-planner', label: 'Study Planner', icon: CalendarDays },
    ],
    TEACHER: [
        { id: 'lesson-plan', label: 'Lesson Plan', icon: ClipboardList },
        { id: 'generate-exam', label: 'Generate Exam', icon: BookOpen },
        { id: 'scheme', label: 'Scheme of Work', icon: Layers },
    ],
    DEFAULT: [
        { id: 'lesson-plan', label: 'Lesson Plan', icon: ClipboardList },
        { id: 'generate-exam', label: 'Generate Exam', icon: BookOpen },
        { id: 'scheme', label: 'Scheme of Work', icon: Layers },
        { id: 'study-planner', label: 'Study Planner', icon: CalendarDays },
    ],
};

type RoleKey = 'STUDENT' | 'TEACHER' | 'DEFAULT';

// All role-specific wording lives here. DEFAULT is used when the role is unknown.
// placeholder() falls back to a generic prompt when no subject is selected
// (before, an empty subject produced "Ask SomaGen about undefined...").
// Note: placeholder is only used by the hidden "Ask a question" section for now.
const copyByRole: Record<RoleKey, {
    introBefore: string;
    introAfter: string;
    itemButton: string;
    itemDescription: string;
    itemPanelTitle: string;
    placeholder: (subject?: string | null) => string;
    whyTitle: string;
    whyBody: string;
}> = {
    STUDENT: {
        introBefore: "I'm here to help you master any topic or answer questions in ",
        introAfter: ". Let's learn together.",
        itemButton: 'Generate Item',
        itemDescription: 'Practice items on topics you choose',
        itemPanelTitle: 'Configure your practice',
        placeholder: (subject) => subject ? `Ask SomaGen about ${subject}...` : 'Ask SomaGen anything...',
        whyTitle: "Here's why you should give it a try",
        whyBody: "Are you struggling with homework, preparing for exams, or just curious about certain concepts? SomaGen explains things step by step and adapts to how you learn. Get clear explanations, worked examples and exam-style practice whenever you need them."
    },
    TEACHER: {
        introBefore: "I'm here to help you plan lessons and build questions and assessments in ",
        introAfter: ". Let's get your class ready.",
        itemButton: 'Generate Item',
        itemDescription: 'Exam-style items aligned to basis of assessment',
        itemPanelTitle: 'Configure your items',
        placeholder: (subject) => subject ? `Ask SomaGen to help you teach ${subject}...` : 'Ask SomaGen to help you teach...',
        whyTitle: "Here's how SomaGen saves you time",
        whyBody: "Planning lessons and writing assessments takes hours. SomaGen helps you draft lesson notes, generate exam-style questions with score guides, and adjust the difficulty for your class, so you can spend more time teaching."
    },
    DEFAULT: {
        introBefore: "I'm here to help you learn, teach and answer questions in ",
        introAfter: ". Let's get started.",
        itemButton: 'Generate Item',
        itemDescription: 'Practice items on topics you choose',
        itemPanelTitle: 'Configure your item',
        placeholder: (subject) => subject ? `Ask SomaGen about ${subject}...` : 'Ask SomaGen anything...',
        whyTitle: "Here's why you should give it a try",
        whyBody: "Whether you're a student preparing for exams or a teacher planning lessons and assessments, SomaGen gives you clear explanations, step-by-step guidance and exam-style questions whenever you need them."
    }
};

// Shared look for the quiz panel's fields. text-base on mobile (16px) stops iOS Safari
// from zooming the page when a field is focused; sm:text-sm keeps desktop compact.
const fieldBase = "bg-[#FAF9F5] dark:bg-[#111] border border-black/10 dark:border-white/10 rounded-xl text-base sm:text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500";
// The list opens inline (in the normal flow), not floating, so the panel grows and the page
// scrolls normally instead of the list being clipped.
const dropdownPanel = "mt-2 bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 overflow-hidden";

// `input` and `setInput` are still in Props (the parent passes them) but are not
// destructured here while the "Ask a question" section is hidden.
const Welcome = ({ sendMessage, loading }: Props) => {
    const { subject } = useChatStore();
    const { userInfo, fetchUser, user } = useAuthStore();
    const { topics, fetchTopics, loadingTopics, otherLevels } = useTopicStore();

    // Role is saved on the profile at signup. Cast so this compiles even if your
    // UserData type doesn't list it yet (better: add `role` to UserData).
    const role = (userInfo as { role?: string } | null)?.role;
    const roleKey: RoleKey = role === 'STUDENT' || role === 'TEACHER' ? role : 'DEFAULT';
    const copy = copyByRole[roleKey];

    // UI State
    const [showQuizOptions, setShowQuizOptions] = useState(false);
    const [selectedValues, setSelectedValues] = useState<string[]>([]);
    const [extraInfo, setExtraInfo] = useState("");
    // const [complexity, setComplexity] = useState("Medium");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // State for the custom complexity dropdown
    // const [isComplexityDropdownOpen, setIsComplexityDropdownOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    // True when a guest tapped the tool card and we should open the tool after they sign in
    const [pendingTool, setPendingTool] = useState(false);

    const level = userInfo?.level_of_education || 'O level';

    // Signed in, subject exists, but only at a level other than the user's.
    // Other empty cases (no search match, no topics, query failed) keep "No topics found".
    const levelMismatch = !!user && !loadingTopics && topics.length === 0 && otherLevels.length > 0;

    // Used to scroll the tool panel into view when the topic list opens
    const panelRef = useRef<HTMLDivElement>(null);
    // Hidden with the "Ask a question" section:
    // const textareaRef = useRef<HTMLTextAreaElement>(null);
    // const complexityDropdownRef = useRef<HTMLDivElement>(null);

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

    // (The click-outside handler for the topics list was removed: the list is inline now,
    // and a scrollbar drag counted as an outside click and closed it. It closes via the field.)

    // Hidden with the "Ask a question" section:
    // Whenever the input is emptied (after sending, or from outside), drop the manual height
    // so the box returns to its normal size instead of staying tall.
    // useEffect(() => {
    //     if (!input && textareaRef.current) textareaRef.current.style.height = "";
    // }, [input]);

    // After a new user signs in or signs up, open the tool they tapped
    useEffect(() => {
        if (user && pendingTool) {
            setShowQuizOptions(true);
            setPendingTool(false);
        }
    }, [user, pendingTool]);

    // If the sign-in sheet is closed without signing in, forget the pending tap
    useEffect(() => {
        if (!isAuthOpen && !user) setPendingTool(false);
    }, [isAuthOpen, user]);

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

    // Open/close the inline topic list; when opening, bring the panel into view
    const toggleDropdown = () => {
        const opening = !isDropdownOpen;
        setIsDropdownOpen(opening);
        if (opening) {
            setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
        }
    };

    // Hidden with the "Ask a question" section:
    // const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    //     setInput(e.target.value);
    //     const el = textareaRef.current;
    //     if (el) {
    //         el.style.height = "auto";
    //         el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    //     }
    // };

    // const handleFocus = () => {
    //     if (!user) {
    //         setIsAuthOpen(true);
    //         textareaRef.current?.blur();
    //     }
    // };

    // Tool card: guests are asked to sign in or create an account first
    const onToolClick = () => {
        if (!user) {
            setPendingTool(true);
            setIsAuthOpen(true);
            return;
        }
        setShowQuizOptions((v) => !v);
    };

    // Hidden with the "Ask a question" section:
    // const onSend = () => {
    //     if (!input.trim() || loading) return;
    //     sendMessage();
    //     // "" returns to the CSS min-height ("auto" briefly collapsed the box)
    //     if (textareaRef.current) textareaRef.current.style.height = "";
    // };

    const onSendQuiz = () => {
        // Drop focus from the "Any specific focus?" field (or the Generate button) so the
        // mobile keyboard closes and stays closed when the chat screen appears.
        (document.activeElement as HTMLElement | null)?.blur();

        // Same gate as the chat box: guests get the sign-in sheet instead of sending
        if (!user) {
            setIsAuthOpen(true);
            return;
        }

        if (loading) return;

        if (selectedValues.length === 0) {
            alert("Please select at least one topic for the quiz.");
            return;
        }

        let request = `Question in topics: [${selectedValues.join(", ")}] in subject: ${subject?.toLowerCase()}`;
        // let request = `Question in topics: [${selectedValues.join(", ")}] in subject: ${subject?.toLowerCase()}. Complexity: ${complexity}`;

        if (extraInfo.trim()) {
            request += `. Focus on: ${extraInfo.trim()}`;
        }

        // Send the text directly. (Calling setInput(request) first only flashed the
        // request in the chat box and was cleared again by sendMessage.)
        sendMessage(request);
    };

    // Enter in the focus field does the same as clicking Generate
    const handleQuizInfo = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            onSendQuiz();
        }
    };

    const filteredData = topics.filter((item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Hidden with the "Ask a question" section:
    // const canSend = !!input.trim() && !loading;

    return (
        <div className="flex flex-col flex-1 items-center justify-start min-h-full w-full pt-6 sm:pt-12 pb-8 transition-colors duration-300 lg:[zoom:0.85]">

            {/* --- Greeting (serif headline, like Claude's home) --- */}
            <div className="w-full max-w-3xl flex flex-col items-center mb-8 text-center animate-in fade-in duration-500">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <CircleDot size={32} strokeWidth={2.5} className="text-violet-600 dark:text-violet-400 shrink-0" />
                    {/* "!" forces the size over any global h1 rule */}
                    <h1
                        //style={{ fontFamily: HEADLINE_FONT }}
                        className="!text-2xl sm:!text-5xl font-normal text-gray-900 dark:text-white tracking-tight"
                    >
                        Hello, {userInfo?.last_name || 'Guest'}
                    </h1>
                </div>
                <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 max-w-xl">
                    {copy.introBefore}{subject && <strong className="font-semibold text-gray-900 dark:text-gray-200">{subject}</strong>}{copy.introAfter}
                </p>
            </div>

            {/* --- Tools (large cards, shown before the chat input) --- */}
            <div className="w-full max-w-3xl mb-6">
                <h3 className="text-[11px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider uppercase mb-3">
                    Tools
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 grid-flow-dense gap-3">
                    {/* Active tool: Generate Item / Practice Questions */}
                    <button
                        onClick={onToolClick}
                        aria-expanded={showQuizOptions}
                        className={`flex items-center gap-4 w-full p-4 sm:p-5 rounded-2xl border text-left active:scale-[0.98] transition-all ${
                            showQuizOptions
                                ? 'bg-violet-50 dark:bg-violet-500/10 border-violet-400 dark:border-violet-500/50'
                                : 'bg-white dark:bg-[#18181b] border-black/10 dark:border-white/10 hover:border-violet-400 dark:hover:border-violet-500/50 hover:shadow-md'
                        }`}
                    >
                        <span className="h-12 w-12 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                            <FileText size={24} strokeWidth={1.75} />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm sm:text-base font-semibold text-gray-900 dark:text-white">{copy.itemButton}</span>
                            <span className="block text-xs sm:text-sm text-gray-500 dark:text-gray-400">{copy.itemDescription}</span>
                        </span>
                    </button>

                    {/* Tool panel: opens right under the Generate Item card, full row width */}
                    {showQuizOptions && (
                        <div
                            ref={panelRef}
                            style={{ scrollMarginBottom: 24 }}
                            className="col-span-full bg-white dark:bg-[#18181b] p-5 sm:p-6 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm animate-in fade-in zoom-in-95 duration-200 space-y-5 text-left"
                        >

                            <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10">
                                <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                                    <Sparkles size={17} className="text-violet-600 dark:text-violet-400" />
                                    {copy.itemPanelTitle}
                                </h3>
                                <button
                                    onClick={() => setShowQuizOptions(false)}
                                    aria-label="Close"
                                    className="p-1.5 -mr-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="space-y-3">
                                {/* Multi-select topics (the list opens inline, inside the panel) */}
                                <div>
                                    <div
                                        onClick={toggleDropdown}
                                        className={`${fieldBase} min-h-[3rem] w-full px-4 py-2.5 flex flex-wrap gap-2 items-center justify-between cursor-pointer hover:border-black/20 dark:hover:border-white/20 transition-colors`}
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
                                                        className="flex items-center gap-1.5 bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-medium"
                                                    >
                                                        {item?.label}
                                                        <button
                                                            onClick={(e) => unSelect(val, e)}
                                                            aria-label={`Remove ${item?.label ?? 'topic'}`}
                                                            className="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                                        >
                                                            <X size={14} strokeWidth={3} />
                                                        </button>
                                                    </span>
                                                );
                                            })}
                                        </div>
                                        <ChevronDown size={18} className={`text-gray-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                    </div>

                                    {isDropdownOpen && (
                                        <div className={dropdownPanel}>
                                            <div className="p-3 border-b border-black/5 dark:border-white/10 relative">
                                                <Search size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
                                                <input
                                                    type="text"
                                                    placeholder="Search topics..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className={`${fieldBase} w-full pl-9 pr-4 py-2 outline-none focus:border-violet-500 transition-colors`}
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
                                                                    className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-xs sm:text-sm transition-colors ${
                                                                        isSelected 
                                                                        ? 'bg-black/[0.05] dark:bg-white/10 text-gray-900 dark:text-white font-medium' 
                                                                        : 'text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5'
                                                                    }`}
                                                                >
                                                                    <span className="truncate pr-4">{item.label}</span>
                                                                    {isSelected && (
                                                                        <span className="h-4 w-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                                                                            <Check size={11} strokeWidth={3.5} className="text-white" />
                                                                        </span>
                                                                    )}
                                                                </li>
                                                            );
                                                        })
                                                    ) : levelMismatch ? (
                                                        <li className="px-4 py-6 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                                                            This subject is offered at {otherLevels.join(' / ')}, but your profile is set to {level}. To see
                                                            its topics, change your level of education in your{' '}
                                                            <a href="/user" className="font-semibold text-violet-600 dark:text-violet-400 underline underline-offset-2">
                                                                profile
                                                            </a>.
                                                        </li>
                                                    ) : (
                                                        <li className="px-4 py-6 text-gray-500 text-center text-xs sm:text-sm">No topics found</li>
                                                    )}
                                                </ul>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Options row: focus + submit (complexity dropdown is commented out) */}
                                <div className="flex flex-col sm:flex-row gap-3">

                                    {/*
                                    <div className="relative w-full sm:w-44 shrink-0" ref={complexityDropdownRef}>
                                        <div
                                            onClick={() => setIsComplexityDropdownOpen(!isComplexityDropdownOpen)}
                                            className={`${fieldBase} h-12 w-full px-4 flex items-center justify-between cursor-pointer hover:border-black/20 dark:hover:border-white/20 transition-colors`}
                                        >
                                            <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                                                {complexityOptions.find(opt => opt.value === complexity)?.label || 'Select Complexity'}
                                            </span>
                                            <ChevronDown size={18} className={`text-gray-400 shrink-0 transition-transform ${isComplexityDropdownOpen ? 'rotate-180' : ''}`} />
                                        </div>

                                        {isComplexityDropdownOpen && (
                                            <div className={dropdownPanel}>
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
                                                                className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-xs sm:text-sm transition-colors ${
                                                                    isSelected 
                                                                    ? 'bg-black/[0.05] dark:bg-white/10 text-gray-900 dark:text-white font-medium' 
                                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5'
                                                                }`}
                                                            >
                                                                <span className="truncate pr-4">{item.label}</span>
                                                                {isSelected && (
                                                                    <span className="h-4 w-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                                                                        <Check size={11} strokeWidth={3.5} className="text-white" />
                                                                    </span>
                                                                )}
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                    */}

                                    <input
                                        type="text"
                                        placeholder="Any specific focus? (Optional)"
                                        value={extraInfo}
                                        onChange={(e) => setExtraInfo(e.target.value)}
                                        onKeyDown={handleQuizInfo}
                                        className={`${fieldBase} w-full sm:flex-1 h-12 px-4 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all`}
                                    />
                                    <button
                                        onClick={onSendQuiz}
                                        disabled={loading}
                                        className="w-full sm:w-auto shrink-0 h-12 px-6 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all whitespace-nowrap"
                                    >
                                        Generate
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Upcoming tools (disabled) */}
                    {upcomingToolsByRole[roleKey].map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            disabled
                            aria-label={`${label} (coming soon)`}
                            className="flex items-center gap-4 w-full p-4 sm:p-5 rounded-2xl border border-dashed border-black/10 dark:border-white/10 text-left cursor-not-allowed opacity-70"
                        >
                            <span className="h-12 w-12 rounded-xl bg-black/[0.05] dark:bg-white/10 text-gray-400 flex items-center justify-center shrink-0">
                                <Icon size={24} strokeWidth={1.75} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm sm:text-base font-semibold text-gray-500 dark:text-gray-400">{label}</span>
                                <span className="block text-xs sm:text-sm text-gray-400 dark:text-gray-500">Coming soon</span>
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* --- Ask a question (temporarily hidden) ---
            <section aria-labelledby="ask-heading" className="w-full max-w-3xl pt-8 border-t border-black/5 dark:border-white/10">
                <h3 id="ask-heading" className="text-[11px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider uppercase mb-1.5">
                    Ask a question
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-3">
                    Type a question or topic to chat with SomaGen. To get practice items, use Generate Item above.
                </p>

                // Chat input (same look as the bar shown once the chat starts)
                <div className="relative flex items-end gap-2 bg-white dark:bg-[#18181b] rounded-[20px] border border-black/10 dark:border-white/10 shadow-[0_2px_10px_rgba(0,0,0,0.04)] focus-within:border-black/20 dark:focus-within:border-white/20 focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-none transition-[box-shadow,border-color] duration-200 pr-2.5 pl-4 py-2.5">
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
                        className="flex-1 bg-transparent min-h-[48px] max-h-[200px] py-3 outline-none text-[16px] leading-relaxed text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 resize-none overflow-y-auto no-scrollbar"
                        rows={1}
                    />

                    <button
                        disabled={!canSend}
                        onClick={onSend}
                        aria-label="Send message"
                        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 mb-0.5 ${
                            canSend
                                ? "bg-violet-600 hover:bg-violet-700 text-white active:scale-95"
                                : "bg-violet-600/25 dark:bg-violet-500/25 text-white/80 cursor-not-allowed"
                        }`}
                    >
                        {loading ? (
                            <Square size={14} fill="currentColor" strokeWidth={3} className="animate-pulse" />
                        ) : (
                            <ArrowUp size={20} strokeWidth={2.5} />
                        )}
                    </button>
                </div>
            </section>
            */}

            <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

            {/* --- Extra information & FAQs (quiet, no card) --- */}
            <div className="w-full max-w-3xl mt-14 pt-8 border-t border-black/5 dark:border-white/10 text-left">
                <div className="max-w-2xl space-y-3">
                    <h2
                        //style={{ fontFamily: HEADLINE_FONT }}
                        className="!text-xl sm:!text-3xl font-normal text-gray-900 dark:text-white tracking-tight"
                    >
                        {copy.whyTitle}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base leading-relaxed">
                        {copy.whyBody}
                    </p>
                </div>

                <div className="w-full mt-10">
                    <h3 className="text-[11px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 tracking-wider uppercase mb-4">
                        SomaGen FAQs - How it works & what you can do
                    </h3>
                    <div className="w-full max-w-2xl">
                        <FAQ role={roleKey} />
                    </div>
                </div>
            </div>

            {/* --- Footer --- */}
            <footer className="w-full max-w-3xl mt-12 pt-6 border-t border-black/5 dark:border-white/10 text-left">
                <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm">
                    <a href={TERMS_URL} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors">Terms of use</a>
                    <a href={PRIVACY_URL} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors">Privacy notice</a>
                    <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("SomaGen Support")}`} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors">Contact support</a>
                    <a href={SUPPORT_WHATSAPP_CHANNEL} target="_blank" rel="noopener noreferrer" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors">WhatsApp channel</a>
                </nav>

                <p className="mt-4 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-2xl">
                    SomaGen is an AI study assistant. Its answers can contain mistakes, so please check important information with your teacher or textbook.
                </p>

                <div className="mt-4 flex flex-col gap-1 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                    <span>Powered by <span className="font-semibold text-gray-700 dark:text-gray-300">{COMPANY_NAME}</span></span>
                    <span>&copy; {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.</span>
                </div>
            </footer>
        </div>
    );
};

export default Welcome;
