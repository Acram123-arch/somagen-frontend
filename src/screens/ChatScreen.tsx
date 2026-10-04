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

// --- SEARCH TAB COMPONENT ---
const SearchTab = ({ input, setInput, sendMessage, loading, isEmpty, isFetchingSession, focusOnMountRef }: any) => {
  const { user } = useAuthStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const showBar = !isEmpty && !isFetchingSession;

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
    if (!input.trim() || loading) return;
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

  // Not mounted while the Welcome screen owns the input. When it mounts it slides/fades
  // in, so the change reads as intentional instead of a sudden jump.
  if (!showBar) return null;

  return (
    <div className="bg-gradient-to-t from-white via-white dark:from-[#09090b] dark:via-[#09090b] to-transparent pt-8 pb-4 md:pb-6 px-4 md:px-8 w-full shrink-0 z-10 animate-in fade-in duration-200">
      <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-white dark:bg-[#121214] rounded-[24px] border border-gray-200 dark:border-white/10 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] dark:shadow-none focus-within:ring-4 focus-within:ring-violet-500/10 focus-within:border-violet-500/50 transition-[box-shadow,border-color] duration-300 pr-2 pl-4 py-2">

        {/* Input Container */}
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
          placeholder="Ask SomaGen..."
          className="flex-1 bg-transparent max-h-[200px] min-h-[44px] py-3 outline-none text-gray-900 dark:text-gray-100 resize-none custom-scrollbar text-[15px] leading-relaxed placeholder-gray-400 dark:placeholder-gray-500"
          rows={1}
        />

        {/* Send Button */}
        <button
          disabled={!input.trim()}
          onClick={onSend}
          className={`h-11 w-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 mb-0.5 ${
            input.trim()
              ? "bg-violet-600 hover:bg-violet-700 text-white shadow-md hover:-translate-y-0.5 active:translate-y-0"
              : "bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-600 cursor-not-allowed"
          }`}
        >
          {loading ? <Square size={16} fill="currentColor" strokeWidth={3} className="animate-pulse" /> : <ArrowUp size={22} strokeWidth={2.5} />}
        </button>
      </div>

      <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

// --- MAIN CHAT SCREEN COMPONENT ---
export default function ChatScreen() {
  const messages = useChatStore((state) => state.messages);
  const addMessage = useChatStore((state) => state.addMessage);
  const fetchSessionById = useChatStore((state) => state.fetchSessionById);
  const sessionId = useChatStore((state) => state.sessionId);
  const setSessionId = useChatStore((state) => state.setSessionId);
  const isInitialLoading = useChatStore((state) => state.isInitialLoading);
  const { userInfo, fetchUser } = useAuthStore();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const { user } = useAuthStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(0);
  const focusInputOnMount = useRef(false);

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
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#09090b] text-gray-900 dark:text-gray-100 font-sans relative overflow-hidden rounded-lg">

      {/* Chat Area Container */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto min-h-0 w-full px-4 md:px-8 pb-4 custom-scrollbar ${isCentered ? "flex items-center justify-center" : ""}`}
      >
        <div className="w-full max-w-3xl mx-auto flex pt-6 md:pt-10 h-full">
          {isFetchingSession ? (
            /* --- SESSION LOADING STATE --- */
            <div className="w-full flex flex-col items-center justify-center h-full animate-in fade-in duration-500">
              <Loader2 className="w-10 h-10 animate-spin text-violet-600 dark:text-violet-500 mb-4" />
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium tracking-wide">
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
            <div className="w-full flex flex-col gap-6 pb-10 min-w-0 self-start">
              {messages.map((item, index) => {
                const isUser = item.role === "user";

                return isUser ? (
                  /* USER MESSAGE CARD */
                  <div key={index} className="w-full flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="bg-gradient-to-br from-violet-600 to-indigo-600 text-white px-6 py-4 rounded-[24px] rounded-br-[6px] max-w-[85%] md:max-w-[75%] shadow-[0_4px_14px_0_rgba(124,58,237,0.15)] text-left flex flex-col gap-1">
                      <div className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                        {item.text}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* AI MESSAGE CARD */
                  <div key={index} className="w-full flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300 min-w-0">
                    <div className="bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/10 rounded-[24px] rounded-bl-[6px] px-4 sm:px-7 py-5 w-full min-w-0 shadow-sm dark:shadow-none text-left flex flex-col gap-3 transition-all">

                      {/* AI Header Info */}
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center border border-violet-200 dark:border-violet-800 shrink-0">
                          <CircleDot size={20} className="text-violet-600 dark:text-violet-400" />
                        </div>
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 tracking-tight">
                          SomaGen
                        </span>
                      </div>

                      {/* AI Content */}
                      <div className="text-gray-800 dark:text-gray-200 leading-relaxed text-[15px] min-w-0 max-w-full overflow-x-auto custom-scrollbar">
                        <LLMResponseRenderer content={item.text} />
                      </div>

                      {/* Actions Bar (Footer) */}
                      <div className="mt-2 pt-3 flex items-center justify-start gap-2 border-t border-gray-100 dark:border-white/5 flex-wrap">
                        {/* Copy Button */}
                        <button
                          onClick={() => handleCopy(item.text, index)}
                          aria-label="Copy to clipboard"
                          className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-200 shrink-0"
                        >
                          {copiedIndex === index ? (
                            <>
                              <Check size={15} strokeWidth={2.5} className="text-emerald-500 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={15} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <div className="w-px h-3.5 bg-gray-300 dark:bg-gray-700 mx-1 shrink-0"></div>

                        {/* Download Button */}
                        <button
                          onClick={() => handleDownloadDocx(item.text, index)}
                          disabled={downloadingIndex === index}
                          aria-label="Download as DOCX"
                          className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                        >
                          {downloadingIndex === index ? (
                            <>
                              <Loader2 size={15} className="animate-spin text-violet-500" />
                              <span className="text-violet-500">Exporting...</span>
                            </>
                          ) : downloadedIndex === index ? (
                            <>
                              <Check size={15} strokeWidth={2.5} className="text-emerald-500 dark:text-emerald-400" />
                              <span className="text-emerald-600 dark:text-emerald-400">Downloaded</span>
                            </>
                          ) : (
                            <>
                              <Download size={15} />
                              <span>Word</span>
                            </>
                          )}
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}

              {/* Loading State Skeleton */}
              {loading && (
                <div className="w-full flex justify-start animate-in fade-in duration-300 min-w-0">
                  <div className="bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/10 rounded-[24px] rounded-bl-[6px] px-4 sm:px-7 py-5 w-full min-w-0 shadow-sm dark:shadow-none text-left flex flex-col gap-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center border border-violet-200 dark:border-violet-800 shrink-0">
                        <CircleDot size={20} className="text-violet-600 dark:text-violet-400" />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 tracking-tight">
                        SomaGen
                      </span>
                    </div>
                    <Loading />
                  </div>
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

      {/* Scroll to Bottom Button */}
      {showScrollBottom && !isEmpty && !isFetchingSession && (
        <button
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-[90px] md:bottom-[100px] left-1/2 -translate-x-1/2 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-md text-gray-700 dark:text-gray-300 p-2.5 rounded-full shadow-lg border border-gray-200/50 dark:border-gray-800/50 z-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all animate-in fade-in zoom-in-95 duration-200"
        >
          <ArrowDown size={18} strokeWidth={2.5} />
        </button>
      )}

      {/* Input Tab */}
      <SearchTab
        input={input}
        setInput={setInput}
        sendMessage={sendMessage}
        loading={loading}
        isEmpty={isEmpty}
        isFetchingSession={isFetchingSession}
        focusOnMountRef={focusInputOnMount}
      />
    </div>
  );
}
