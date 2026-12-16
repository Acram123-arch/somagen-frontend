import { useState, useRef, useEffect } from "react";
import { Loader2, X, Search, Sparkles, ChevronDown, Check } from "lucide-react";
import { useChatStore, useAuthStore, useTopicStore } from "./state";

// Same field look as the Welcome panel
const fieldBase =
  "bg-[#FAF9F5] dark:bg-[#111] border border-black/10 dark:border-white/10 rounded-xl text-base sm:text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500";

type Props = {
  title: string;
  loading?: boolean;
  // Receives the finished request text, e.g. "Question in topics: [...] in subject: ..."
  onSubmit: (request: string) => void;
  onClose?: () => void;
};

export default function GenerateItemPanel({ title, loading, onSubmit, onClose }: Props) {
  const { subject } = useChatStore();
  const { userInfo, user } = useAuthStore();
  const { topics, fetchTopics, loadingTopics, otherLevels } = useTopicStore();
  const level = userInfo?.level_of_education || "O level";

  const levelMismatch = !!user && !loadingTopics && topics.length === 0 && otherLevels.length > 0;

  const [selected, setSelected] = useState<string[]>([]);
  const [extra, setExtra] = useState("");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (subject && level) fetchTopics(subject.toLowerCase(), level);
  }, [subject, level, fetchTopics]);

  // Close the dropdown when tapping outside it
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  // Opening the dropdown near the bottom of the chat would hide it behind the floating
  // input bar, so scroll the panel into view after it opens.
  const toggleOpen = () => {
    setOpen((o) => !o);
    setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 50);
  };

  const toggle = (v: string) =>
    setSelected((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  const submit = () => {
    // Close the mobile keyboard
    (document.activeElement as HTMLElement | null)?.blur();
    if (loading) return;
    if (selected.length === 0) {
      alert("Please select at least one topic for the quiz.");
      return;
    }
    // The panel (not the agent) builds the query, so only real topics can be sent
    let request = `Question in topics: [${selected.join(", ")}] in subject: ${subject?.toLowerCase()}`;
    if (extra.trim()) request += `. Focus on: ${extra.trim()}`;
    onSubmit(request);
  };

  const filtered = topics.filter((t) => t.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div
      ref={panelRef}
      className="mt-4 bg-white dark:bg-[#18181b] p-5 rounded-2xl border border-black/10 dark:border-white/10 shadow-sm space-y-4 text-left font-sans text-[14px] animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10">
        <h3 className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <Sparkles size={17} className="text-violet-600 dark:text-violet-400" />
          {title}
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1.5 rounded-lg text-gray-400 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Multi-select topics */}
      <div className="relative" ref={dropdownRef}>
        <div
          onClick={toggleOpen}
          className={`${fieldBase} min-h-[3rem] w-full px-4 py-2.5 flex flex-wrap gap-2 items-center justify-between cursor-pointer hover:border-black/20 dark:hover:border-white/20 transition-colors`}
        >
          <div className="flex flex-wrap gap-2 flex-1">
            {selected.length === 0 && <span className="text-gray-400 dark:text-gray-500">Select topics to cover...</span>}
            {selected.map((v) => (
              <span
                key={v}
                className="flex items-center gap-1.5 bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-medium"
              >
                {topics.find((t) => t.value === v)?.label}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(v);
                  }}
                  aria-label="Remove topic"
                  className="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                >
                  <X size={14} strokeWidth={3} />
                </button>
              </span>
            ))}
          </div>
          <ChevronDown size={18} className={`text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>

        {open && (
          <div className="absolute z-20 w-full mt-2 bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-xl shadow-lg shadow-black/10 overflow-hidden">
            <div className="p-3 border-b border-black/5 dark:border-white/10 relative">
              <Search size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics..."
                className={`${fieldBase} w-full pl-9 pr-4 py-2 outline-none focus:border-violet-500 transition-colors`}
              />
            </div>

            {loadingTopics ? (
              <div className="flex justify-center p-8">
                <Loader2 size={24} className="animate-spin text-violet-600" />
              </div>
            ) : (
              <ul className="max-h-64 overflow-y-auto py-1">
                {filtered.length > 0 ? (
                  filtered.map((t) => {
                    const on = selected.includes(t.value);
                    return (
                      <li
                        key={t.value}
                        onClick={() => toggle(t.value)}
                        className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-xs sm:text-sm transition-colors ${
                          on
                            ? "bg-black/[0.05] dark:bg-white/10 text-gray-900 dark:text-white font-medium"
                            : "text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5"
                        }`}
                      >
                        <span className="truncate pr-4">{t.label}</span>
                        {on && (
                          <span className="h-4 w-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                            <Check size={11} strokeWidth={3.5} className="text-white" />
                          </span>
                        )}
                      </li>
                    );
                  })
                ) : levelMismatch ? (
                  <li className="px-4 py-6 text-center text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                    This subject is offered at {otherLevels.join(" / ")}, but your profile is set to {level}. To see its
                    topics, change your level of education in your{" "}
                    <a href="/user" className="font-semibold text-violet-600 dark:text-violet-400 underline underline-offset-2">
                      profile
                    </a>
                    .
                  </li>
                ) : (
                  <li className="px-4 py-6 text-gray-500 text-center text-xs sm:text-sm">No topics found</li>
                )}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Focus + submit */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Any specific focus? (Optional)"
          className={`${fieldBase} w-full sm:flex-1 h-12 px-4 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all`}
        />
        <button
          onClick={submit}
          disabled={loading}
          className="w-full sm:w-auto shrink-0 h-12 px-6 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all whitespace-nowrap"
        >
          Generate
        </button>
      </div>
    </div>
  );
}
