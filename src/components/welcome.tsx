import React, { useState, useRef, useEffect } from 'react';
import { FileText, Loader2, X, Search, Sparkles, ChevronDown, CircleDot, Check, BookOpen, Layers, CalendarDays, ClipboardList } from 'lucide-react';
import AuthGate from "../components/authSheet";
import { useChatStore, useAuthStore, useTopicStore } from './state';
import FAQ from './faqs';

type Props = {
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  // `override` lets the quiz flow send its request directly (setInput is async)
  sendMessage: (override?: string) => Promise<void>;
  loading: boolean;
  isEmpty: boolean;
}

// --- FOOTER CONFIG ---
const COMPANY_NAME = "LeNet Tech Labs";
const SUPPORT_EMAIL = "acramkagimu@gmail.com";
const SUPPORT_WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029VbCwVyT1CYoYIi8usW1R";
// TODO: check these point to your real Terms and Privacy pages
const TERMS_URL = "/terms";
const PRIVACY_URL = "/privacy";

type RoleKey = 'STUDENT' | 'TEACHER' | 'DEFAULT';

// Upcoming tools, shown as disabled cards. Remove one here when its real card is ready.
const lessonPlan = { id: 'lesson-plan', label: 'Lesson Plan', icon: ClipboardList };
const exam = { id: 'generate-exam', label: 'Generate Exam', icon: BookOpen };
const scheme = { id: 'scheme', label: 'Scheme of Work', icon: Layers };
const planner = { id: 'study-planner', label: 'Study Planner', icon: CalendarDays };
const upcomingToolsByRole: Record<RoleKey, { id: string; label: string; icon: typeof BookOpen }[]> = {
  STUDENT: [planner],
  TEACHER: [lessonPlan, exam, scheme],
  DEFAULT: [lessonPlan, exam, scheme, planner],
};

// All role-specific wording. DEFAULT is used when the role is unknown.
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

// text-base on mobile (16px) stops iOS Safari from zooming when a field is focused
const fieldBase = "bg-[#FAF9F5] dark:bg-[#111] border border-black/10 dark:border-white/10 rounded-xl text-base sm:text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500";
// The list opens inline, so the panel grows and the page scrolls normally
const dropdownPanel = "mt-1.5 bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 overflow-hidden";
const sectionLabel = "text-[13px] font-medium text-gray-500 dark:text-gray-400 mb-2";
const footerLink = "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors";

const Welcome = ({ sendMessage, loading }: Props) => {
  const { subject } = useChatStore();
  const { userInfo, fetchUser, user } = useAuthStore();
  const { topics, fetchTopics, loadingTopics, otherLevels } = useTopicStore();

  const role = (userInfo as { role?: string } | null)?.role;
  const roleKey: RoleKey = role === 'STUDENT' || role === 'TEACHER' ? role : 'DEFAULT';
  const copy = copyByRole[roleKey];

  const [showQuizOptions, setShowQuizOptions] = useState(false);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [extraInfo, setExtraInfo] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  // True when a guest tapped the tool card and we should open it after sign in
  const [pendingTool, setPendingTool] = useState(false);

  const level = userInfo?.level_of_education || 'O level';
  // Signed in, but the subject only exists at a level other than the user's
  const levelMismatch = !!user && !loadingTopics && topics.length === 0 && otherLevels.length > 0;
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = fetchUser();
    return () => unsubscribe();
  }, [fetchUser]);

  useEffect(() => {
    if (subject && level) fetchTopics(subject.toLowerCase(), level);
  }, [subject, level, fetchTopics]);

  useEffect(() => {
    if (user && pendingTool) {
      setShowQuizOptions(true);
      setPendingTool(false);
    }
  }, [user, pendingTool]);

  useEffect(() => {
    if (!isAuthOpen && !user) setPendingTool(false);
  }, [isAuthOpen, user]);

  const toggleSelection = (value: string) => {
    setSelectedValues((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const unSelect = (value: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedValues((prev) => prev.filter((item) => item !== value));
  };

  const toggleDropdown = () => {
    const opening = !isDropdownOpen;
    setIsDropdownOpen(opening);
    if (opening) {
      setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    }
  };

  const onToolClick = () => {
    if (!user) {
      setPendingTool(true);
      setIsAuthOpen(true);
      return;
    }
    setShowQuizOptions((v) => !v);
  };

  const onSendQuiz = () => {
    // Drop focus so the mobile keyboard closes and stays closed
    (document.activeElement as HTMLElement | null)?.blur();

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
    if (extraInfo.trim()) request += `. Focus on: ${extraInfo.trim()}`;
    sendMessage(request);
  };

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
    <div className="flex flex-col flex-1 items-center justify-start min-h-full w-full pt-6 sm:pt-10 pb-6 transition-colors duration-300">

      {/* Greeting */}
      <div className="w-full max-w-2xl flex flex-col items-center mb-6 text-center animate-in fade-in duration-500">
        <div className="flex items-center justify-center gap-2 mb-2">
          <CircleDot size={24} strokeWidth={2.5} className="text-violet-600 dark:text-violet-400 shrink-0" />
          {/* "!" forces the size over any global h1 rule */}
          <h1 className="!text-2xl sm:!text-[32px] font-normal text-gray-900 dark:text-white tracking-tight">
            Hello, {userInfo?.last_name || 'Guest'}
          </h1>
        </div>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-xl">
          {copy.introBefore}{subject && <strong className="font-semibold text-gray-900 dark:text-gray-200">{subject}</strong>}{copy.introAfter}
        </p>
      </div>

      {/* Tools */}
      <div className="w-full max-w-2xl mb-6">
        <h3 className={sectionLabel}>Tools</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 grid-flow-dense gap-2">
          <button
            onClick={onToolClick}
            aria-expanded={showQuizOptions}
            className={`flex items-center gap-3 w-full p-3 rounded-xl border text-left active:scale-[0.98] transition-all ${
              showQuizOptions
                ? 'bg-black/[0.04] dark:bg-white/10 border-black dark:border-white/50'
                : 'bg-white dark:bg-[#18181b] border-black/10 dark:border-white/10 hover:border-black/40 dark:hover:border-white/40 hover:shadow-md'
            }`}
          >
            <span className="h-9 w-9 rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0">
              <FileText size={18} strokeWidth={1.75} />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-medium text-gray-900 dark:text-white">{copy.itemButton}</span>
              <span className="block text-[13px] text-gray-500 dark:text-gray-400">{copy.itemDescription}</span>
            </span>
          </button>

          {showQuizOptions && (
            <div
              ref={panelRef}
              style={{ scrollMarginBottom: 24 }}
              className="col-span-full bg-white dark:bg-[#18181b] p-3 rounded-xl border border-black/10 dark:border-white/10 shadow-sm animate-in fade-in zoom-in-95 duration-200 space-y-2.5 text-left"
            >
              <div className="flex items-center justify-between pb-2 border-b border-black/5 dark:border-white/10">
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-black dark:text-white" />
                  {copy.itemPanelTitle}
                </h3>
                <button
                  onClick={() => setShowQuizOptions(false)}
                  aria-label="Close"
                  className="p-1 -mr-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="space-y-2.5">
                <div>
                  {/* Topics field */}
                  <div
                    onClick={toggleDropdown}
                    className={`${fieldBase} min-h-[2.25rem] w-full px-3 py-1 flex flex-wrap gap-1.5 items-center justify-between cursor-pointer hover:border-black/20 dark:hover:border-white/20 transition-colors`}
                  >
                    <div className="flex flex-wrap gap-1.5 flex-1">
                      {selectedValues.length === 0 && (
                        <span className="text-xs text-gray-400 dark:text-gray-500">Select topics to cover...</span>
                      )}
                      {selectedValues.map((val) => {
                        const item = topics.find((d) => d.value === val);
                        return (
                          <span
                            key={val}
                            className="flex items-center gap-1 bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200 px-1.5 py-0.5 rounded-md text-[11px] leading-tight font-medium"
                          >
                            {item?.label}
                            <button
                              onClick={(e) => unSelect(val, e)}
                              aria-label={`Remove ${item?.label ?? 'topic'}`}
                              className="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                            >
                              <X size={11} strokeWidth={3} />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                    <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>

                  {/* Inline topic list */}
                  {isDropdownOpen && (
                    <div className={dropdownPanel}>
                      <div className="p-1.5 border-b border-black/5 dark:border-white/10 relative">
                        <Search size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search topics..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className={`${fieldBase} w-full pl-8 pr-3 py-1 outline-none focus:border-black dark:focus:border-white/60 transition-colors`}
                        />
                      </div>

                      {loadingTopics ? (
                        <div className="flex justify-center p-4">
                          <Loader2 size={18} className="animate-spin text-black dark:text-white" />
                        </div>
                      ) : (
                        <ul className="max-h-48 overflow-y-auto py-0.5">
                          {filteredData.length > 0 ? (
                            filteredData.map((item) => {
                              const isSelected = selectedValues.includes(item.value);
                              return (
                                <li
                                  key={item.value}
                                  onClick={() => toggleSelection(item.value)}
                                  className={`px-3 py-1.5 cursor-pointer flex items-center justify-between text-xs transition-colors ${
                                    isSelected
                                      ? 'bg-black/[0.05] dark:bg-white/10 text-gray-900 dark:text-white font-medium'
                                      : 'text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5'
                                  }`}
                                >
                                  <span className="truncate pr-3">{item.label}</span>
                                  {isSelected && (
                                    <span className="h-3.5 w-3.5 rounded-full bg-black dark:bg-white flex items-center justify-center shrink-0">
                                      <Check size={9} strokeWidth={3.5} className="text-white dark:text-black" />
                                    </span>
                                  )}
                                </li>
                              );
                            })
                          ) : levelMismatch ? (
                            <li className="px-3 py-3 text-center text-xs text-gray-600 dark:text-gray-300">
                              This subject is offered at {otherLevels.join(' / ')}, but your profile is set to {level}. To see
                              its topics, change your level of education in your{' '}
                              <a href="/user" className="font-semibold text-black dark:text-white underline underline-offset-2">
                                profile
                              </a>.
                            </li>
                          ) : (
                            <li className="px-3 py-3 text-gray-500 text-center text-xs">No topics found</li>
                          )}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* Focus + submit */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Any specific focus? (Optional)"
                    value={extraInfo}
                    onChange={(e) => setExtraInfo(e.target.value)}
                    onKeyDown={handleQuizInfo}
                    className={`${fieldBase} w-full sm:flex-1 h-9 px-3 outline-none focus:border-black focus:ring-2 focus:ring-black/10 dark:focus:border-white/60 dark:focus:ring-white/20 transition-all`}
                  />
                  <button
                    onClick={onSendQuiz}
                    disabled={loading}
                    className="w-full sm:w-auto shrink-0 h-9 px-4 bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed text-white dark:text-black rounded-xl font-semibold text-xs active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>
          )}

          {upcomingToolsByRole[roleKey].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              disabled
              aria-label={`${label} (coming soon)`}
              className="flex items-center gap-3 w-full p-3 rounded-xl border border-dashed border-black/10 dark:border-white/10 text-left cursor-not-allowed opacity-70"
            >
              <span className="h-9 w-9 rounded-lg bg-black/[0.05] dark:bg-white/10 text-gray-400 flex items-center justify-center shrink-0">
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium text-gray-500 dark:text-gray-400">{label}</span>
                <span className="block text-[13px] text-gray-400 dark:text-gray-500">Coming soon</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* Extra information and FAQs */}
      <div className="w-full max-w-2xl mt-8 pt-6 border-t border-black/5 dark:border-white/10 text-left">
        <div className="space-y-2">
          <h2 className="!text-lg sm:!text-sm font-medium text-gray-900 dark:text-white tracking-tight">
            {copy.whyTitle}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-[15px] sm:text-xs leading-relaxed">{copy.whyBody}</p>
        </div>

        <div className="w-full mt-6">
          <h3 className={sectionLabel}>SomaGen FAQs - How it works & what you can do</h3>
          <FAQ role={roleKey} />
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-2xl mt-8 pt-6 border-t border-black/5 dark:border-white/10 text-left">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
          <a href={TERMS_URL} className={footerLink}>Terms of use</a>
          <a href={PRIVACY_URL} className={footerLink}>Privacy notice</a>
          <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("SomaGen Support")}`} className={footerLink}>Contact support</a>
          <a href={SUPPORT_WHATSAPP_CHANNEL} target="_blank" rel="noopener noreferrer" className={footerLink}>WhatsApp channel</a>
        </nav>

        <p className="mt-4 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          SomaGen is an AI study assistant. Its answers can contain mistakes, so please check important information with your teacher or textbook.
        </p>

        <div className="mt-4 flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400">
          <span>Powered by <span className="font-semibold text-gray-700 dark:text-gray-300">{COMPANY_NAME}</span></span>
          <span>&copy; {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
