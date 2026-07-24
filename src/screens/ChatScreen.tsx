import React, { useState, useRef, useEffect } from "react";
import { ArrowDown, ArrowUp, Square, Loader2, Download, Check, Copy } from "lucide-react";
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
const SearchTab = ({ input, setInput, sendMessage, loading, isEmpty, isFetchingSession }: any) => {
  const { user } = useAuthStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Auto-resize textarea function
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
    sendMessage();
    if (textareaRef.current) textareaRef.current.style.height = "auto"; // Reset height
  };

  return (
    <div className={(!isEmpty && !isFetchingSession) ? `bg-gradient-to-t from-white via-white dark:from-[#09090b] dark:via-[#09090b] to-transparent pt-8 pb-4 md:pb-6 px-4 md:px-8 w-full shrink-0 z-10` : `hidden`}>
      <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-white dark:bg-[#121214] rounded-[24px] border border-gray-200 dark:border-white/10 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] dark:shadow-none focus-within:ring-4 focus-within:ring-violet-500/10 focus-within:border-violet-500/50 transition-all duration-300 pr-2 pl-4 py-2">

        {/* Input Container */}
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
          placeholder="Ask Singularity..."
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

  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
  const [downloadedIndex, setDownloadedIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = fetchUser();
    return () => unsubscribe();
  }, [fetchUser]);

  // Scroll to bottom functionality
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages.length > 0) scrollToBottom();
  }, [messages]);

  // HANDLE COPY
  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // --- 2. DOWNLOAD AS DOCX FUNCTION (FASTAPI BACKEND) ---
  const handleDownloadDocx = async (text: string, index: number) => {
    setDownloadingIndex(index);
    try {
      // Send raw text to the FastAPI endpoint
      const response = await api.post(`/generate-docx?doc_type=default`, text, {
        headers: { 
          "Content-Type": "text/plain" 
        },
        responseType: "blob", // CRITICAL: Tells Axios to expect a binary file, not JSON
      });

      // Trigger the download using file-saver
      saveAs(response.data, "Singularity_Response.docx");

      // Update UX state to show success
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

  const sendMessage = async () => {
    if (!input.trim()) return;

    if (!userInfo) {
      console.log("User not loaded yet");
      return;
    }

    const userMessage: Message = { role: "user", text: input.trim() };
    addMessage(userMessage);
    setLoading(true);
    setInput("");
    setIsError(false);

    try {
      const data = {
        chat: { message: input, session_id: sessionId || null },
        user_id: { uid: user?.uid }
      };

      const response = await api.post(`/query/`, data, {
        headers: { "Content-Type": "application/json" }
      });

      const aiMessage: Message = { role: "agent", text: response.data.answer };
      if (response.data.session_id !== sessionId) {
        setSessionId(response.data.session_id);
      }
      addMessage(aiMessage);
    } catch (err: any) {
      // CATCH THE 402 PAYWALL ERROR AND REDIRECT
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
    const lastUserMessage = [...messages].reverse().find(msg => msg.role === "user");

    if (!lastUserMessage) {
      console.log("No user message found to retry.");
      return;
    }
    setLoading(true);
    setIsError(false);

    try {
      const data = {
        chat: { 
          message: lastUserMessage.text, 
          session_id: sessionId || null 
        },
        user_id: { uid: user?.uid }
      };

      const response = await api.post(`/query/`, data, {
        headers: { "Content-Type": "application/json" }
      });

      const aiMessage: Message = { role: "agent", text: response.data.answer };

      if (response.data.session_id !== sessionId) {
        setSessionId(response.data.session_id);
      }
      addMessage(aiMessage);
    } catch (err: any) {
      console.error("Retry failed:", err);
      // CATCH THE 402 PAYWALL ERROR AND REDIRECT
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

  return (
    <div className={`flex flex-col ${(isEmpty || isFetchingSession) ? 'min-h-full' : 'h-full'} w-full bg-white dark:bg-[#09090b] text-gray-900 dark:text-gray-100 font-sans relative overflow-hidden rounded-lg`}>

      {/* Chat Area Container */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto min-h-0 w-full px-4 md:px-8 pb-4 custom-scrollbar ${(isEmpty || isFetchingSession) ? 'flex items-center justify-center' : ''}`}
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
            <div className="w-full flex flex-col gap-8 pb-10">
              {messages.map((item, index) => {
                const isUser = item.role === "user";
                return (
                  <React.Fragment key={index + item.text}>
                    <div className={`w-full flex ${isUser ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                      <div 
                        className={`px-5 py-3.5 text-[15px] leading-relaxed shadow-sm ${
                          isUser 
                            ? "bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white rounded-3xl rounded-br-sm max-w-[85%] md:max-w-[70%] text-left" 
                            : "bg-transparent text-gray-800 dark:text-gray-200 w-full shadow-none text-left"
                        }`}
                      >
                        <LLMResponseRenderer content={item.text} />
                        {/* --- AI MESSAGE ACTIONS BAR --- */}
                        {!isUser && (
                          <div className="mt-3 flex items-center justify-start gap-1.5
                          transition-opacity duration-200">

                            {/* Copy Button */}
                            <button
                              onClick={() => handleCopy(item.text, index)}
                              aria-label="Copy to clipboard"
                              className="flex items-center gap-1.5 p-1.5 -ml-1.5 text-xs font-medium text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200 rounded-md hover:bg-gray-100 dark:hover:bg-white/10 transition-colors duration-200"
                            >
                              {copiedIndex === index ? (
                                <>
                                  <Check size={16} strokeWidth={2.5} className="text-emerald-500 dark:text-emerald-400" />
                                  <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <Copy size={20} className='text-gray-500'/>
                              )}
                            </button>

                            {/* Divider */}
                            <div className="w-px h-3.5 bg-gray-300 dark:bg-gray-700 mx-1"></div>

                            {/* Download Button */}
                            <button
                              onClick={() => handleDownloadDocx(item.text, index)}
                              disabled={downloadingIndex === index}
                              aria-label="Download as DOCX"
                              className="flex items-center gap-1.5 p-1.5 text-xs font-medium text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200 rounded-md hover:bg-gray-100 dark:hover:bg-white/10 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {downloadingIndex === index ? (
                                <>
                                  <Loader2 size={16} className="animate-spin text-violet-500" />
                                  <span className="text-violet-500">Exporting...</span>
                                </>
                              ) : downloadedIndex === index ? (
                                <>
                                  <Check size={16} strokeWidth={2.5} className="text-emerald-500 dark:text-emerald-400" />
                                  <span className="text-emerald-600 dark:text-emerald-400">Downloaded</span>
                                </>
                              ) : (
                                <>
                                  <Download size={20} className='text-gray-500'/>
                                  <span className="hidden sm:inline text-gray-500">Export Word</span>
                                </>
                              )}
                            </button>

                          </div>
                        )}

                      </div>
                    </div>

                    {/* Loading State for AI reply */}
                    {loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-[-10px] pl-5 animate-in fade-in duration-300">
                        <Loading />
                      </div>
                    )}

                    {/* Error State */}
                    {isError && !loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-[-10px] pl-5 animate-in fade-in duration-300">
                        <Error sendMessage={retry} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Dummy div to scroll to */}
              <div ref={messagesEndRef} className="h-6 shrink-0" /> 
            </div>
          )}
        </div>
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollBottom && !isEmpty && !isFetchingSession && (
        <button 
          onClick={scrollToBottom}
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
      />
    </div>
  );
}