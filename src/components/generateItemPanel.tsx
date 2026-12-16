import { useState, useRef, useEffect } from "react";
import { Loader2, X, Search, Sparkles, ChevronDown, Check } from "lucide-react";
import { useChatStore, useAuthStore, useTopicStore } from "./state";

// --- Claude-style look: warm neutrals, soft borders, serif title, clay accent ---
// Change ACCENT_* to use another brand color (e.g. your violet) in one place.
const ACCENT_TEXT = "text-[#141413] dark:text-[#f5f4ed]";
const ACCENT_BG = "bg-[#141413] hover:bg-[#2b2a28] text-white dark:bg-[#f5f4ed] dark:hover:bg-white dark:text-[#141413]";
const ACCENT_FOCUS = "focus:border-black/40 focus:ring-2 focus:ring-black/10 dark:focus:border-white/40 dark:focus:ring-white/10";
const card =
  "bg-white dark:bg-[#1f1e1d] border border-[#e6e3d8] dark:border-white/10 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.04)]";
const field =
  "bg-[#FAF9F5] dark:bg-[#262624] border border-[#e6e3d8] dark:border-white/10 rounded-xl text-base sm:text-[13px] text-[#29261b] dark:text-[#f5f4ed] placeholder-[#8a8878] dark:placeholder-[#8a8878]";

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
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (subject && level) fetchTopics(subject.toLowerCase(), level);
  }, [subject, level, fetchTopics]);

  // The topic list opens inline (it pushes the panel taller instead of floating over the chat),
  // so the chat container just scrolls. After it opens, bring the panel into view; scrollMarginBottom
  // on the panel keeps it clear of the floating input bar. It only closes via the field itself.
  const toggleOpen = () => {
    const opening = !open;
    setOpen(opening);
    if (opening) {
      setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 80);
    }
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
      style={{ scrollMarginBottom: 120 }}
      className={`${card} mt-3 w-full max-w-md p-3.5 space-y-3 text-left font-sans text-[13px] animate-in fade-in duration-200`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-serif text-[16px] leading-snug font-normal text-[#29261b] dark:text-[#f5f4ed] flex items-center gap-2">
            <Sparkles size={14} className={`${ACCENT_TEXT} shrink-0`} />
            {title}
          </h3>
          <p className="mt-0.5 text-[11px] text-[#73726c] dark:text-[#9a998f]">
            Pick topics and an optional focus.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1 -mr-1 -mt-0.5 rounded-lg text-[#8a8878] hover:text-[#29261b] dark:hover:text-white hover:bg-[#F0EEE6] dark:hover:bg-white/10 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Multi-select topics */}
      <div>
        <div
          onClick={toggleOpen}
          className={`${field} min-h-[2.5rem] w-full px-3 py-1.5 flex flex-wrap gap-2 items-center justify-between cursor-pointer hover:border-[#cfccbd] dark:hover:border-white/20 transition-colors`}
        >
          <div className="flex flex-wrap gap-1.5 flex-1">
            {selected.length === 0 && <span className="text-[#8a8878]">Select topics to cover...</span>}
            {selected.map((v) => (
              <span
                key={v}
                className="flex items-center gap-1.5 bg-[#F0EEE6] dark:bg-white/10 text-[#29261b] dark:text-[#f5f4ed] pl-2 pr-1 py-0.5 rounded-md text-xs font-medium"
              >
                {topics.find((t) => t.value === v)?.label}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(v);
                  }}
                  aria-label="Remove topic"
                  className="p-0.5 rounded text-[#8a8878] hover:text-[#29261b] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 focus:outline-none transition-colors"
                >
                  <X size={12} strokeWidth={2.5} />
                </button>
              </span>
            ))}
          </div>
          <ChevronDown size={16} className={`text-[#8a8878] shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>

        {open && (
          <div className={`${card} mt-2 overflow-hidden`}>
            <div className="p-2 border-b border-[#e6e3d8] dark:border-white/10 relative">
              <Search size={15} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#8a8878]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics..."
                className={`${field} w-full pl-9 pr-3 py-1.5 outline-none transition-colors ${ACCENT_FOCUS}`}
              />
            </div>

            {loadingTopics ? (
              <div className="flex justify-center p-8">
                <Loader2 size={22} className={`animate-spin ${ACCENT_TEXT}`} />
              </div>
            ) : (
              <ul className="max-h-52 overflow-y-auto p-1">
                {filtered.length > 0 ? (
                  filtered.map((t) => {
                    const on = selected.includes(t.value);
                    return (
                      <li
                        key={t.value}
                        onClick={() => toggle(t.value)}
                        className={`px-2.5 py-2 rounded-lg cursor-pointer flex items-center justify-between text-xs sm:text-[13px] transition-colors ${
                          on
                            ? "bg-[#F0EEE6] dark:bg-white/10 text-[#29261b] dark:text-white font-medium"
                            : "text-[#3d3d3a] dark:text-[#c2c0b6] hover:bg-[#F5F4ED] dark:hover:bg-white/5"
                        }`}
                      >
                        <span className="truncate pr-4">{t.label}</span>
                        {on && <Check size={14} strokeWidth={2.5} className={`${ACCENT_TEXT} shrink-0`} />}
                      </li>
                    );
                  })
                ) : levelMismatch ? (
                  <li className="px-4 py-6 text-center text-xs sm:text-sm text-[#73726c] dark:text-[#c2c0b6]">
                    This subject is offered at {otherLevels.join(" / ")}, but your profile is set to {level}. To see its
                    topics, change your level of education in your{" "}
                    <a href="/user" className={`font-semibold ${ACCENT_TEXT} underline underline-offset-2`}>
                      profile
                    </a>
                    .
                  </li>
                ) : (
                  <li className="px-4 py-6 text-[#73726c] text-center text-xs sm:text-sm">No topics found</li>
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
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Any specific focus? (Optional)"
          className={`${field} w-full sm:flex-1 h-10 px-3 outline-none transition-all ${ACCENT_FOCUS}`}
        />
        <button
          onClick={submit}
          disabled={loading}
          className={`w-full sm:w-auto shrink-0 h-10 px-5 ${ACCENT_BG} disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium text-[13px] active:scale-[0.98] transition-all whitespace-nowrap`}
        >
          Generate
        </button>
      </div>
    </div>
  );
}
