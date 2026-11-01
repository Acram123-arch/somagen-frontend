import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { ArrowDown, ArrowUp, Square, Loader2, Download, Check, Copy, CircleDot } from "lucide-react";
import AuthGate from "../components/authSheet";
import LLMResponseRenderer from "../utils/textParser";
import Welcome from "../components/welcome";
import Error from "../components/error";
import { useChatStore, useAuthStore } from "../components/state";
import Loading from "../components/loading";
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
  onNewChat,
}: any) => {
  const { user } = useAuthStore();
  // Computed here so the input bar owns its own disabled state
  const limitReached = useChatStore(
    (s) => s.messages.filter((m) => m.role === "agent").length >= MAX_AI_MESSAGES
  );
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
    <div ref={barRef} className="absolute bottom-0 inset-x-0 z-10 pointer-events-none pt-2 pb-4 md:pb-6 px-4 md:px-8 animate-in fade-in duration-200">
      {/* Limit notice: sits right above the (now disabled) input */}
      {limitReached && (
        <div className="pointer-events-auto max-w-3xl mx-auto mb-2 flex items-center justify-between gap-3 bg-white dark:bg-[#18181b] rounded-[20px] border border-black/10 dark:border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-none px-4 py-3 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              This conversation has reached its limit
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Start a new chat to continue.
            </p>
          </div>
          <button
            onClick={onNewChat}
            className="shrink-0 h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium active:scale-95 transition-all"
          >
            New chat
          </button>
        </div>
      )}

      <div
        className={`pointer-events-auto max-w-3xl mx-auto relative flex items-end gap-2 bg-white dark:bg-[#18181b] rounded-[20px] border border-black/10 dark:border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-none transition-[box-shadow,border-color,opacity] duration-200 pr-2.5 pl-4 py-2.5 ${
          limitReached
            ? "opacity-60"
            : "focus-within:border-black/20 dark:focus-within:border-white/20 focus-within:shadow-[0_6px_28px_rgba(0,0,0,0.12)]"
        }`}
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
          disabled={limitReached}
          placeholder={limitReached ? "Start a new chat to continue" : "Reply to SomaGen..."}
          className="flex-1 bg-transparent max-h-[200px] min-h-[40px] py-2.5 outline-none text-gray-900 dark:text-gray-100 resize-none custom-scrollbar text-[16px] leading-relaxed placeholder-gray-400 dark:placeholder-gray-500 disabled:cursor-not-allowed"
          rows={1}
        />

        {/* Send Button */}
        <button
          disabled={!input.trim() || limitReached}
          onClick={onSend}
          aria-label="Send message"
          className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 mb-0.5 ${
            input.trim() && !limitReached
              ? "bg-violet-600 hover:bg-violet-700 text-white active:scale-95"
              : "bg-violet-600/25 dark:bg-violet-500/25 text-white/80 cursor-not-allowed"
          }`}
        >
          {loading ? <Square size={14} fill="currentColor" strokeWidth={3} className="animate-pulse" /> : <ArrowUp size={20} strokeWidth={2.5} />}
        </button>
      </div>

      <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

// Small icon-style action button used under assistant replies
const actionBtn =
  "flex items-center gap-1.5 h-8 px-2 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-black/[0.05] dark:hover:bg-white/10 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed shrink-0";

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
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [inputHeight, setInputHeight] = useState(0); // live height of the floating input overlay
  const isPaid = PAID_STATUSES.includes(String(userInfo?.subscription_status ?? "").toUpperCase());

  const { user } = useAuthStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(0);
  const focusInputOnMount = useRef(false);
  const pinnedRef = useRef(true); // true while we should keep the view glued to the bottom

  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
  const [downloadedIndex, setDownloadedIndex] = useState<number | null>(null);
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
    if (messages.length > prevMessageCount.current) pinnedRef.current = true;
    prevMessageCount.current = messages.length;
  }, [messages]);

  // Also keep pinned to the bottom when the loading skeleton / error appears
  useEffect(() => {
    if (loading || isError) requestAnimationFrame(() => scrollToBottom("smooth"));
  }, [loading, isError]);

  // The input overlay grows when the limit card appears (or the textarea expands). A smooth
  // scroll that started before that has an outdated target and stops short, leaving the last
  // reply's buttons behind the overlay. Jump straight to the new bottom (this also cancels the
  // in-flight smooth scroll) if we're pinned.
  useEffect(() => {
    if (inputHeight === 0 || !pinnedRef.current) return;
    const id = requestAnimationFrame(() => {
      const el = scrollContainerRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
    return () => cancelAnimationFrame(id);
  }, [inputHeight]);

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

  // Handle manual scroll to toggle "Scroll to Bottom" button
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    if (isNearBottom) pinnedRef.current = true;
    setShowScrollBottom(!isNearBottom);
  };

  // Only a real user gesture (wheel/touch) unpins. Scroll events fired by our own smooth
  // scrolling must not, or the pin is lost mid-animation.
  const handleUserScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    pinnedRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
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

  // `override` lets other components (the Welcome quiz flow) send a specific text.
  // It's needed because setInput() is async: calling setInput(x) and then sendMessage()
  // would still send the OLD input from this render.
  const sendMessage = async (override?: string) => {
    // Ignore double-sends while a request is already running
    if (loading) return;

    // typeof check: if this is ever wired straight to onClick, the click event
    // must not be mistaken for message text
    const text = (typeof override === "string" ? override : input).trim();
    if (!text) return;

    if (!userInfo) {
      console.log("User not loaded yet");
      return;
    }

    focusInputOnMount.current = true; // keep the mobile keyboard open across the Welcome -> chat swap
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
      if (err.response && err.response.status === 402) {
        navigate("/subscription");
      } else {
        setIsError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const retry = async () => {
    const lastUserMessage = [...messages].reverse().find((msg) => msg.role === "user");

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
        navigate("/subscription");
      } else {
        setIsError(true);
      }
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
        onWheel={handleUserScroll}
        onTouchMove={handleUserScroll}
        className={`flex-1 overflow-y-auto overflow-x-hidden min-h-0 w-full px-4 md:px-8 custom-scrollbar ${
          isCentered ? "flex items-center justify-center pb-4" : ""
        }`}
        style={isCentered ? undefined : { paddingBottom: inputHeight ? inputHeight + 24 : 144 }}
      >
        <div className="w-full max-w-3xl mx-auto flex pt-6 md:pt-10 h-full">
          {isFetchingSession ? (
            /* --- SESSION LOADING STATE --- */
            <div className="w-full flex flex-col items-center justify-center h-full animate-in fade-in duration-500">
              <Loader2 className="w-8 h-8 animate-spin text-violet-600 dark:text-violet-500 mb-4" />
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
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
            <div className="w-full flex flex-col gap-8 pb-10 min-w-0 self-start">
              {messages.map((item, index) => {
                const isUser = item.role === "user";

                return isUser ? (
                  /* USER MESSAGE: soft rounded bubble, no gradient */
                  <div key={index} className="w-full flex justify-end animate-in fade-in duration-300">
                    <div className="bg-[#F0EEE6] dark:bg-white/10 text-gray-900 dark:text-gray-100 px-4 py-3 rounded-2xl max-w-[85%] md:max-w-[75%] text-left">
                      <div className="text-[13px] sm:text-[16px] md:text-[18px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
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
                      className="text-gray-900 dark:text-gray-100 leading-[1.7] text-[15px] sm:text-[19px] md:text-[21px] min-w-0 max-w-full break-words [overflow-wrap:anywhere]"
                    >
                      <LLMResponseRenderer content={item.text} />
                    </div>

                    {/* Quiet action row: brand mark + icon actions */}
                    <div className="mt-3 flex items-center justify-start gap-1 flex-wrap">
                      <CircleDot size={18} strokeWidth={2.5} className="text-violet-600 dark:text-violet-400 mr-1.5 shrink-0" />

                      {/* Copy */}
                      <button
                        onClick={() => handleCopy(item.text, index)}
                        aria-label="Copy to clipboard"
                        title="Copy"
                        className={actionBtn}
                      >
                        {copiedIndex === index ? (
                          <>
                            <Check size={16} strokeWidth={2.5} className="text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <Copy size={16} strokeWidth={1.75} />
                        )}
                      </button>

                      {/* Download as Word (paid plans only) */}
                      {isPaid && (
                        <button
                          onClick={() => handleDownloadDocx(item.text, index)}
                          disabled={downloadingIndex === index}
                          aria-label="Download as DOCX"
                          title="Download as Word"
                          className={actionBtn}
                        >
                          {downloadingIndex === index ? (
                            <>
                              <Loader2 size={16} className="animate-spin text-violet-500" />
                              <span className="text-violet-500">Exporting...</span>
                            </>
                          ) : downloadedIndex === index ? (
                            <>
                              <Check size={16} strokeWidth={2.5} className="text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Downloaded</span>
                            </>
                          ) : (
                            <>
                              <Download size={16} strokeWidth={1.75} />
                              <span>Word</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Loading State */}
              {loading && (
                <div className="w-full min-w-0 flex flex-col gap-3 animate-in fade-in duration-300 text-left">
                  <CircleDot size={18} strokeWidth={2.5} className="text-violet-600 dark:text-violet-400 animate-pulse" />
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
          className="absolute left-1/2 -translate-x-1/2 bg-white dark:bg-[#18181b] text-gray-600 dark:text-gray-300 p-2 rounded-full shadow-md border border-black/10 dark:border-white/10 z-40 hover:bg-gray-50 dark:hover:bg-white/10 transition-all animate-in fade-in zoom-in-95 duration-200"
        >
          <ArrowDown size={18} strokeWidth={2} />
        </button>
      )}

      {/* Input Tab (transparent overlay). Owns the limit notice and disables itself at the cap. */}
      <SearchTab
        input={input}
        setInput={setInput}
        sendMessage={sendMessage}
        loading={loading}
        isEmpty={isEmpty}
        isFetchingSession={isFetchingSession}
        focusOnMountRef={focusInputOnMount}
        onHeightChange={setInputHeight}
        onNewChat={handleNewChat}
      />
    </div>
  );
}
//revert 