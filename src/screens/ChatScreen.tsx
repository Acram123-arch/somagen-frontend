import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { ArrowDown, ArrowUp, Square, Loader2, Download, Check, Copy, CircleDot, Lock } from "lucide-react";
import AuthGate from "../components/authSheet";
import LLMResponseRenderer from "../utils/textParser";
import Welcome from "../components/welcome";
import GenerateItemPanel from "../components/generateItemPanel";
import Error from "../components/error";
import { useChatStore, useAuthStore } from "../components/state";
import Loading from "../components/loading";
import UpgradeModal, { UpgradeReason } from "../components/upgradeModal";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { saveAs } from "file-saver";

interface Message {
  role: string;
  text: string;
}

// Font for assistant replies (system font, nothing to load)
const AI_FONT = '"Times New Roman", Times, serif';

// Paid features (downloads, saved chats) are only for users with a paid plan.
// ACTIVE is what the profile screens treat as Pro; COMPLETED is accepted too.
const PAID_STATUSES = ["ACTIVE", "COMPLETED"];

// After this many AI replies the user is asked to start a new chat.
const MAX_AI_MESSAGES = 2;

// Warm page background (light) used by the screen
const PAGE_BG = "bg-[#FAF9F5] dark:bg-[#09090b]";

// The agent ends a reply with this marker when the Generate Item panel should show.
// It is parsed at render time, so it also works for reloaded sessions.
const MARKER = "[[generate_item]]";
const parseReply = (t: string) => ({
  hasPanel: t.includes(MARKER),
  clean: t.replace(MARKER, "").trim(),
});

// --- SEARCH TAB COMPONENT ---
const SearchTab = ({
  input,
  setInput,
  sendMessage,
  loading,
  isEmpty,
  isFetchingSession,
  focusOnMountRef,
  onHeightChange,
  limitReached,
  onNewChat,
}: any) => {
  const { user } = useAuthStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const showBar = !isEmpty && !isFetchingSession;

  // Report the overlay's real height to the parent (and keep reporting as the textarea grows)
  // so the scroll-to-bottom button and the list's bottom padding can follow it.
  useEffect(() => {
    const el = barRef.current;
    if (!showBar || !el) {
      onHeightChange?.(0);
      return;
    }
    const update = () => onHeightChange?.(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onHeightChange?.(0);
    };
  }, [showBar, onHeightChange]);

  // Auto-resize textarea function
  const resize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    resize();
  };

  const handleFocus = () => {
    if (!user) {
      setIsAuthOpen(true);
      textareaRef.current?.blur();
    }
  };

  const onSend = () => {
    if (!input.trim() || loading || limitReached) return;
    sendMessage();
    // Reset to the CSS min-height instead of "auto" so the bar doesn't collapse and shift
    if (textareaRef.current) textareaRef.current.style.height = "";
  };

  // Keep the height in sync if the input is cleared/changed from outside
  // (e.g. the Welcome screen set it, or it was reset after sending)
  useEffect(() => {
    if (!input && textareaRef.current) textareaRef.current.style.height = "";
  }, [input]);

  // MOBILE FIX: the Welcome textarea (which has the keyboard open) unmounts on first send,
  // so the keyboard closes, the viewport grows back, and the bar jumps. Hand focus straight
  // to this textarea in a layout effect (still inside the tap gesture) so the keyboard
  // stays open and the viewport never resizes.
  // The flag is only set for messages typed in a textarea; quiz sends leave it false.
  useLayoutEffect(() => {
    if (showBar && focusOnMountRef?.current) {
      focusOnMountRef.current = false;
      textareaRef.current?.focus({ preventScroll: true });
    }
  }, [showBar, focusOnMountRef]);

  // Not mounted while the Welcome screen owns the input. When it mounts it fades in,
  // so the change reads as intentional instead of a sudden jump.
  if (!showBar) return null;

  return (
    // Transparent overlay pinned to the bottom of the screen. Messages scroll underneath it.
    // pointer-events-none lets scrolling/taps pass through the empty gaps around the card;
    // the card itself turns pointer events back on.
    <div ref={barRef} className="absolute bottom-0 inset-x-0 z-10 pointer-events-none pt-2 pb-4 md:pb-6 lg:pb-4 px-4 md:px-8 animate-in fade-in duration-200">
      {/* Limit notice: replaces the input once the limit is reached */}
      {limitReached && (
        <div className="pointer-events-auto max-w-3xl lg:max-w-2xl mx-auto flex items-center justify-between gap-3 bg-white dark:bg-[#18181b] rounded-[20px] border border-black/10 dark:border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-none px-4 py-3 lg:py-2.5 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <div className="min-w-0">
            <p className="font-serif text-[15px] lg:text-[13px] leading-tight text-gray-900 dark:text-gray-100">
              This conversation has reached its limit
            </p>
            <p className="text-xs lg:text-[11px] text-gray-500 dark:text-gray-400">
              Start a new chat to continue.
            </p>
          </div>
          <button
            onClick={onNewChat}
            className="font-serif shrink-0 h-9 lg:h-8 px-4 lg:px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm lg:text-[13px] font-medium active:scale-95 transition-all"
          >
            New chat
          </button>
        </div>
      )}

      {/* Input is hidden entirely once the limit is reached */}
      {!limitReached && (
        <div
          className="pointer-events-auto max-w-3xl lg:max-w-2xl mx-auto relative flex items-end gap-2 bg-white dark:bg-[#18181b] rounded-[20px] border border-black/10 dark:border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.08)] focus-within:border-black/20 dark:focus-within:border-white/20 focus-within:shadow-[0_6px_28px_rgba(0,0,0,0.12)] dark:shadow-none transition-[box-shadow,border-color] duration-200 pr-2.5 pl-4 py-2.5 lg:py-1.5"
        >
          {/* Input */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onFocus={handleFocus}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Reply to SomaGen..."
            className="flex-1 bg-transparent max-h-[200px] min-h-[40px] lg:min-h-[36px] py-2.5 lg:py-2 outline-none text-gray-900 dark:text-gray-100 resize-none custom-scrollbar text-[16px] lg:text-[14px] leading-relaxed placeholder-gray-400 dark:placeholder-gray-500"
            rows={1}
          />

          {/* Send Button */}
          <button
            disabled={!input.trim()}
            onClick={onSend}
            aria-label="Send message"
            className={`h-9 w-9 lg:h-8 lg:w-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 mb-0.5 ${
              input.trim()
                ? "bg-violet-600 hover:bg-violet-700 text-white active:scale-95"
                : "bg-violet-600/25 dark:bg-violet-500/25 text-white/80 cursor-not-allowed"
            }`}
          >
            {loading ? (
              <Square size={14} fill="currentColor" strokeWidth={3} className="lg:w-3 lg:h-3 animate-pulse" />
            ) : (
              <ArrowUp size={20} strokeWidth={2.5} className="lg:w-4 lg:h-4" />
            )}
          </button>
        </div>
      )}

      <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

// Small icon-style action button used under assistant replies
const actionBtn =
  "flex items-center gap-1.5 lg:gap-1 h-8 lg:h-7 px-2 lg:px-1.5 rounded-lg text-xs lg:text-[11px] font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed shrink-0";

// --- MAIN CHAT SCREEN COMPONENT ---
export default function ChatScreen() {
  const messages = useChatStore((state) => state.messages);
  const addMessage = useChatStore((state) => state.addMessage);
  const fetchSessionById = useChatStore((state) => state.fetchSessionById);
  const sessionId = useChatStore((state) => state.sessionId);
  const setSessionId = useChatStore((state) => state.setSessionId);
  // Sets sessionId and clears messages in one update, so the refetch effect below can't fire
  const setActiveSessionId = useChatStore((state) => state.setActiveSessionId);
  const isInitialLoading = useChatStore((state) => state.isInitialLoading);
  const { userInfo, fetchUser } = useAuthStore();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [inputHeight, setInputHeight] = useState(0); // live height of the floating input overlay
  const isPaid = PAID_STATUSES.includes(String(userInfo?.subscription_status ?? "").trim().toUpperCase());

  // Once the conversation has MAX_AI_MESSAGES agent replies, the input is disabled and a "New chat" notice shows.
  // Replies that only open the Generate Item panel (they contain the marker) don't count toward the limit.
  const limitReached =
    messages.filter((m: Message) => m.role === "agent" && !m.text.includes(MARKER)).length >= MAX_AI_MESSAGES;

  const { user } = useAuthStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(0);
  const focusInputOnMount = useRef(false);

  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
  const [downloadedIndex, setDownloadedIndex] = useState<number | null>(null);
  const [pdfDownloadingIndex, setPdfDownloadingIndex] = useState<number | null>(null);
  const [pdfDownloadedIndex, setPdfDownloadedIndex] = useState<number | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = fetchUser();
    return () => unsubscribe();
  }, [fetchUser]);

  // Scroll to bottom functionality
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (messages.length > 0) {
      // First render of a conversation (first message, or a loaded session): jump instantly.
      // A smooth scroll while the layout is still settling is what makes content "slide".
      const behavior: ScrollBehavior = prevMessageCount.current === 0 ? "auto" : "smooth";
      requestAnimationFrame(() => scrollToBottom(behavior));
    }
    prevMessageCount.current = messages.length;
  }, [messages]);

  // Also keep pinned to the bottom when the loading skeleton / error appears
  useEffect(() => {
    if (loading || isError) requestAnimationFrame(() => scrollToBottom("smooth"));
  }, [loading, isError]);

  // HANDLE COPY
  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  // --- DOWNLOAD AS DOCX FUNCTION ---
  const handleDownloadDocx = async (text: string, index: number) => {
    setDownloadingIndex(index);
    try {
      const response = await api.post(`/generate-docx?doc_type=default`, text, {
        headers: { "Content-Type": "text/plain" },
        responseType: "blob",
      });

      saveAs(response.data, "SomaGen_Response.docx");

      setDownloadedIndex(index);
      setTimeout(() => setDownloadedIndex(null), 2000);
    } catch (err) {
      console.error("Failed to generate DOCX from backend: ", err);
    } finally {
      setDownloadingIndex(null);
    }
  };

  // --- DOWNLOAD AS PDF FUNCTION ---
  const handleDownloadPdf = async (text: string, index: number) => {
    setPdfDownloadingIndex(index);
    try {
      const response = await api.post(`/generate-pdf`, text, {
        headers: { "Content-Type": "text/plain" },
        responseType: "blob",
      });
      saveAs(response.data, "SomaGen_Response.pdf");
      setPdfDownloadedIndex(index);
      setTimeout(() => setPdfDownloadedIndex(null), 2000);
    } catch (err) {
      console.error("Failed to generate PDF from backend: ", err);
    } finally {
      setPdfDownloadingIndex(null);
    }
  };

  // Handle manual scroll to toggle "Scroll to Bottom" button
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollBottom(!isNearBottom);
  };

  useEffect(() => {
    if (sessionId && messages.length === 0) {
      fetchSessionById(sessionId);
    }
  }, [sessionId, fetchSessionById, messages.length]);

  // START NEW CHAT: empty sessionId means the backend creates a fresh session on the next message
  const handleNewChat = () => {
    setActiveSessionId("");
    setInput("");
    setIsError(false);
    setShowScrollBottom(false);
    prevMessageCount.current = 0;
  };

  // `override` lets other components (the Welcome quiz flow and the Generate Item panel)
  // send a specific text. It's needed because setInput() is async: calling setInput(x) and
  // then sendMessage() would still send the OLD input from this render.
  const sendMessage = async (override?: string) => {
    // Ignore double-sends while a request is already running, or once the chat is full
    if (loading || limitReached) return;

    // typeof check: if this is ever wired straight to onClick, the click event
    // must not be mistaken for message text
    const text = (typeof override === "string" ? override : input).trim();
    if (!text) return;

    if (!userInfo) {
      console.log("User not loaded yet");
      return;
    }

    // Only hand focus to the chat input when the message was typed in a textarea, to keep
    // the mobile keyboard open across the Welcome -> chat swap. Quiz sends (override string)
    // should not open the keyboard.
    focusInputOnMount.current = typeof override !== "string";
    const userMessage: Message = { role: "user", text };
    addMessage(userMessage);
    setLoading(true);
    setInput("");
    setIsError(false);

    try {
      const data = {
        chat: { message: text, session_id: sessionId || null },
        user_id: { uid: user?.uid },
      };

      const response = await api.post(`/query/`, data, {
        headers: { "Content-Type": "application/json" },
      });

      const aiMessage: Message = { role: "agent", text: response.data.answer };
      if (response.data.session_id !== sessionId) {
        setSessionId(response.data.session_id);
      }
      addMessage(aiMessage);
    } catch (err: any) {
      // 402: free messages used up / subscription not active
      if (err.response && err.response.status === 402) {
        setUpgradeReason("limit");
      }
      setIsError(true); // keeps a retry button if the modal is closed
    } finally {
      setLoading(false);
    }
  };

  const retry = async () => {
    const lastUserMessage = [...messages].reverse().find((msg: Message) => msg.role === "user");

    if (!lastUserMessage) {
      console.log("No user message found to retry.");
      return;
    }
    setLoading(true);
    setIsError(false);

    try {
      const data = {
        chat: { message: lastUserMessage.text, session_id: sessionId || null },
        user_id: { uid: user?.uid },
      };

      const response = await api.post(`/query/`, data, {
        headers: { "Content-Type": "application/json" },
      });

      const aiMessage: Message = { role: "agent", text: response.data.answer };

      if (response.data.session_id !== sessionId) {
        setSessionId(response.data.session_id);
      }
      addMessage(aiMessage);
    } catch (err: any) {
      if (err.response && err.response.status === 402) {
        setUpgradeReason("limit");
      }
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const isFetchingSession = isInitialLoading && !!sessionId;
  const isEmpty = !isFetchingSession && messages.length === 0;
  const isCentered = isEmpty || isFetchingSession;

  return (
    // Always h-full (was min-h-full in the empty state) so the container never changes size
    // when the first message is sent.
    <div className={`flex flex-col h-full w-full ${PAGE_BG} text-gray-900 dark:text-gray-100 relative overflow-hidden`}>

      {/* Chat Area Container.
          In chat mode it gets large bottom padding so the last message can scroll clear of the
          floating input; messages are visible behind the transparent input area. */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto overflow-x-hidden min-h-0 w-full px-4 md:px-8 custom-scrollbar ${
          isCentered ? "flex items-center justify-center pb-4" : ""
        }`}
        style={isCentered ? undefined : { paddingBottom: inputHeight ? inputHeight + 24 : 144 }}
      >
        <div className={`w-full max-w-3xl mx-auto flex pt-6 md:pt-10 lg:pt-8 h-full ${isCentered ? "" : "lg:max-w-2xl"}`}>
          {isFetchingSession ? (
            /* --- SESSION LOADING STATE --- */
            <div className="w-full flex flex-col items-center justify-center h-full animate-in fade-in duration-500">
              <Loader2 className="w-8 h-8 lg:w-6 lg:h-6 animate-spin text-violet-600 dark:text-violet-500 mb-4" />
              <p className="text-sm lg:text-[13px] text-gray-500 dark:text-gray-400 font-medium">
                Loading conversation...
              </p>
            </div>
          ) : isEmpty ? (
            /* --- WELCOME SCREEN --- */
            <Welcome
              input={input}
              setInput={setInput}
              sendMessage={sendMessage}
              loading={loading}
              isEmpty={isEmpty}
            />
          ) : (
            /* --- MESSAGES LIST --- */
            <div className="w-full flex flex-col gap-8 lg:gap-6 pb-10 min-w-0 self-start">
              {messages.map((item: Message, index: number) => {
                const isUser = item.role === "user";
                const { hasPanel, clean } = parseReply(item.text);

                return isUser ? (
                  /* USER MESSAGE: soft rounded bubble, no gradient */
                  <div key={index} className="w-full flex justify-end animate-in fade-in duration-300">
                    <div className="bg-[#F0EEE6] dark:bg-white/10 text-gray-900 dark:text-gray-100 px-4 py-3 lg:px-3.5 lg:py-2 rounded-2xl max-w-[85%] md:max-w-[75%] text-left">
                      <div className="text-[13px] sm:text-[16px] md:text-[18px] lg:text-[14px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                        {item.text}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ASSISTANT MESSAGE: plain text on the page, no card */
                  <div key={index} className="w-full min-w-0 animate-in fade-in duration-300 text-left">

                    {/* Content */}
                    <div
                      style={{ fontFamily: AI_FONT }}
                      className="text-gray-900 dark:text-gray-100 leading-[1.7] lg:leading-[1.6] text-[15px] sm:text-[19px] md:text-[21px] lg:text-[17px] min-w-0 max-w-full break-words [overflow-wrap:anywhere]"
                    >
                      <LLMResponseRenderer content={clean} />
                    </div>

                    {/* Generate Item panel: only on the latest reply, hidden once the user submits */}
                    {hasPanel && index === messages.length - 1 && !loading && (
                      <GenerateItemPanel
                        title="Configure your items"
                        loading={loading}
                        onSubmit={(request) => sendMessage(request)}
                      />
                    )}

                    {/* Quiet action row: brand mark + icon actions (not shown on panel replies) */}
                    {!hasPanel && (
                      <div className="mt-3 lg:mt-2 flex items-center justify-start gap-1 flex-wrap">
                        <CircleDot size={18} strokeWidth={2.5} className="lg:w-3.5 lg:h-3.5 text-violet-600 dark:text-violet-400 mr-1.5 shrink-0" />

                        {/* Copy */}
                        <button
                          onClick={() => handleCopy(clean, index)}
                          aria-label="Copy to clipboard"
                          title="Copy"
                          className={actionBtn}
                        >
                          {copiedIndex === index ? (
                            <>
                              <Check size={16} strokeWidth={2.5} className="lg:w-3.5 lg:h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <Copy size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5" />
                          )}
                        </button>

                        {/* Download as Word: visible to everyone, locked for free plans */}
                        <button
                          onClick={() => (isPaid ? handleDownloadDocx(clean, index) : setUpgradeReason("download"))}
                          disabled={downloadingIndex === index}
                          aria-label={isPaid ? "Download as DOCX" : "Upgrade to download as DOCX"}
                          title={isPaid ? "Download as Word" : "Upgrade to download"}
                          className={actionBtn}
                        >
                          {downloadingIndex === index ? (
                            <>
                              <Loader2 size={16} className="lg:w-3.5 lg:h-3.5 animate-spin text-violet-500" />
                              <span className="text-violet-500">Exporting...</span>
                            </>
                          ) : downloadedIndex === index ? (
                            <>
                              <Check size={16} strokeWidth={2.5} className="lg:w-3.5 lg:h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Downloaded</span>
                            </>
                          ) : (
                            <>
                              <Download size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5" />
                              <span>Word</span>
                              {!isPaid && <Lock size={12} className="lg:w-2.5 lg:h-2.5 text-gray-400" />}
                            </>
                          )}
                        </button>

                        {/* Download as PDF: locked for free plans */}
                        <button
                          onClick={() => (isPaid ? handleDownloadPdf(clean, index) : setUpgradeReason("download"))}
                          disabled={pdfDownloadingIndex === index}
                          aria-label={isPaid ? "Download as PDF" : "Upgrade to download as PDF"}
                          title={isPaid ? "Download as PDF" : "Upgrade to download"}
                          className={actionBtn}
                        >
                          {pdfDownloadingIndex === index ? (
                            <>
                              <Loader2 size={16} className="lg:w-3.5 lg:h-3.5 animate-spin text-violet-500" />
                              <span className="text-violet-500">Exporting...</span>
                            </>
                          ) : pdfDownloadedIndex === index ? (
                            <>
                              <Check size={16} strokeWidth={2.5} className="lg:w-3.5 lg:h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Downloaded</span>
                            </>
                          ) : (
                            <>
                              <Download size={16} strokeWidth={1.75} className="lg:w-3.5 lg:h-3.5" />
                              <span>PDF</span>
                              {!isPaid && <Lock size={12} className="lg:w-2.5 lg:h-2.5 text-gray-400" />}
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Loading State */}
              {loading && (
                <div className="w-full min-w-0 flex flex-col gap-3 animate-in fade-in duration-300 text-left">
                  <CircleDot size={18} strokeWidth={2.5} className="lg:w-3.5 lg:h-3.5 text-violet-600 dark:text-violet-400 animate-pulse" />
                  <Loading />
                </div>
              )}

              {/* Error State */}
              {isError && !loading && (
                <div className="w-full flex justify-start animate-in fade-in duration-300">
                  <Error sendMessage={retry} />
                </div>
              )}

              {/* Dummy div to scroll to */}
              <div ref={messagesEndRef} className="h-6 shrink-0" />
            </div>
          )}
        </div>
      </div>

      {/* Scroll to Bottom Button (sits just above the floating input / limit card) */}
      {showScrollBottom && !isEmpty && !isFetchingSession && (
        <button
          onClick={() => scrollToBottom("smooth")}
          aria-label="Scroll to bottom"
          style={{ bottom: (inputHeight || 100) + 12 }}
          className="absolute left-1/2 -translate-x-1/2 bg-white dark:bg-[#18181b] text-gray-600 dark:text-gray-300 p-2 lg:p-1.5 rounded-full shadow-md border border-black/10 dark:border-white/10 z-40 hover:bg-gray-50 dark:hover:bg-white/10 transition-all animate-in fade-in zoom-in-95 duration-200"
        >
          <ArrowDown size={18} strokeWidth={2} className="lg:w-4 lg:h-4" />
        </button>
      )}

      {/* Input Tab (transparent overlay). Shows the limit notice and disables itself at the cap. */}
      <SearchTab
        input={input}
        setInput={setInput}
        sendMessage={sendMessage}
        loading={loading}
        isEmpty={isEmpty}
        isFetchingSession={isFetchingSession}
        focusOnMountRef={focusInputOnMount}
        onHeightChange={setInputHeight}
        limitReached={limitReached}
        onNewChat={handleNewChat}
      />

      {/* Paywall: opens on 402 or on a locked download */}
      <UpgradeModal reason={upgradeReason} onClose={() => setUpgradeReason(null)} />
    </div>
  );
}
