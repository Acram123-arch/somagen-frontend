import React, { useState, useRef, useEffect } from "react";
//import axios from "axios";
//import { ArrowUp, ArrowDown, Square, X } from "lucide-react"; // npm install lucide-react
import { ArrowDown, ArrowUp,Square} from "lucide-react";
import AuthGate from "../components/authSheet";
import LLMResponseRenderer from "../utils/textParser";
import Welcome from "../components/welcome";
import Error from "../components/error";
import { useChatStore,useAuthStore } from "../components/state";
import Loading from "../components/loading";
import api from "../services/api";

interface Message {
  role: string;
  text: string;
}

// --- SEARCH TAB COMPONENT ---
const SearchTab = ({ input, setInput, sendMessage, loading, isEmpty }: any) => {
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
    <div className={!isEmpty?`fixed bottom-0 left-0 right-0  
    bg-gradient-to-t from-white via-white dark:from-[#141414] dark:via-[#141414] 
    to-transparent pt-6 pb-4 px-4 md:static`:`hidden`}
    >
      <div className="max-w-4xl mx-auto flex items-end gap-2">
        {/* Input Container */}
        <div className="flex-1 bg-white dark:bg-black/5 rounded-3xl border border-gray-300 
        dark:border-gray-300 focus:border-gray-300 dark:focus:border-gray-500 transition-colors 
        shadow-sm relative flex items-end overflow-hidden ">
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
            placeholder="Ask singularity..."
            className="w-full bg-transparent max-h-[200px] min-h-[45px] py-3.5 px-6 outline-none 
            text-gray-900 dark:text-gray-100 resize-none overflow-y-auto"
            rows={1}
          />
        </div>

        {/* Send Button */}
        <button
          disabled={!input.trim()}
          onClick={onSend}
          className={`h-[45px] w-[45px] rounded-full flex items-center justify-center transition-colors ${
            input.trim() 
              ? "bg-gray-900 text-white dark:bg-white dark:text-black hover:opacity-80" 
              : "bg-gray-400 text-white dark:bg-white dark:text-black cursor-not-allowed"
          }`}
        >
          {loading ? <Square size={18} fill="currentColor" strokeWidth={3}/> : <ArrowUp size={30} strokeWidth={3} />}
        </button>
      </div>
      
      <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

// --- MAIN CHAT SCREEN COMPONENT ---
export default function ChatScreen() {
  const messages = useChatStore((state)=>state.messages);
  const addMessage = useChatStore((state)=>state.addMessage);
  const fetchSessionById = useChatStore((state)=>state.fetchSessionById)
  const sessionId = useChatStore((state)=>state.sessionId)
  const setSessionId = useChatStore((state)=>state.setSessionId)
  const isInitialLoading = useChatStore((state)=>state.isInitialLoading)
  const {userInfo,fetchUser} = useAuthStore()
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const { user } = useAuthStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
        const unsubscribe = fetchUser();

        return () => unsubscribe();
    }, []);
  // Scroll to bottom functionality

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages.length > 0) scrollToBottom();
  }, [messages]);

  // Handle manual scroll to toggle "Scroll to Bottom" button
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollBottom(!isNearBottom);
  };

  useEffect(()=>{
    if(sessionId && messages.length === 0){
      fetchSessionById(sessionId);
    }
  },[sessionId,fetchSessionById]);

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
        chat: { message: input, session_id: sessionId||null },
        user_id: { uid:user?.uid }
      };
      
      const response = await api.post(`/query/`, data, {
        headers: { "Content-Type": "application/json" }
      });

      const aiMessage: Message = { role: "agent", text: response.data.answer };
      if (response.data.session_id !== sessionId){
        setSessionId(response.data.session_id);
      }
      addMessage(aiMessage);
    } catch (err: any) {
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const retry = async () => {
    // Retry logic utilizing the last user message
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
          message:lastUserMessage.text, 
          session_id: sessionId||null 
        },
        user_id: { uid: user?.uid }
      };
      
      const response = await api.post(`/query/`, data, {
        headers: { "Content-Type": "application/json" }
      });
      //console.log("API Response:", response.data.answer);
      const aiMessage: Message = { role: "agent", text: response.data.answer };

      if (response.data.session_id !== sessionId){
      setSessionId(response.data.session_id);
      }
      addMessage(aiMessage);
    } catch (err: any) {
      console.error("Retry failed:", err);
      setIsError(true);
    } finally {
      setLoading(false);
    }
    
  };

  const isFetchingSession = isInitialLoading && !!sessionId
  const isEmpty =!isFetchingSession && messages.length === 0;

  return (
  
  <div 
  className={`flex flex-col ${isEmpty?'min-h-full':'h-full'} w-full bg-white dark:bg-[#141414] text-gray-900 dark:text-gray-100 
    font-sans relative overflow-hidden rounded`}>

      {/* Chat Area Container */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto min-h-0 w-full px-4 md:px-8 pb-36 ${isEmpty ? 'flex items-center justify-center' : ''}`}
      >
        <div className="w-full max-w-4xl mx-auto flex pt-5 mx-w-full h-full ">
          {isEmpty ? (
            <Welcome 
            input={input} 
            setInput={setInput} 
            sendMessage={sendMessage} 
            loading={loading} 
            isEmpty={isEmpty}
            />
          ) : (
            <div className="w-full flex flex-col gap-6 pb-10">
              {messages.map((item, index) => {
                const isUser = item.role === "user";
                return (
                  <React.Fragment key={index + item.text}>
                  <div className={`w-full flex  ${isUser ? "justify-end" : "justify-start"}`}>
                    <div 
                      className={`px-5 py-3 rounded-2xl   ${
                        isUser 
                          ? "bg-gray-100 dark:bg-[#2f2f2f] text-black text-left break-words dark:text-white rounded-tr-sm  max-w-[85%] text-sm md:max-w-[75%]" 
                          : "bg-transparent  text-left text-sm text-gray-900 dark:text-gray-100 max-w-[95%] break-words"
                      }`}
                    >
                      <LLMResponseRenderer content={item.text}/>
                    </div>
                  </div>
                  {/* Loading & Error States (Appended to latest AI spot) */}
                    {loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-2 pl-4"><Loading /></div>
                    )}
                    {isError && !loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-2 pl-4"><Error sendMessage={retry}/></div>
                    )}
                  </React.Fragment>
                );
              })}
              
              {/* Dummy div to scroll to */}
              <div ref={messagesEndRef} className="h-4" /> 
            </div>
          )}
        </div>
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollBottom && !isEmpty&&(
        <button 
          onClick={scrollToBottom}
          className="absolute bottom-28 left-1/2 md:bottom-28 md:right-28 md:right-auto md:left-1/2 md:-ml-6 bg-white dark:bg-gray-800 text-gray-800 
          dark:text-gray-200 p-2 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 z-40 hover:bg-gray-50 
          dark:hover:bg-gray-700 transition"
        >
          <ArrowDown size={20} />
        </button>
      )}

      {/* Input Tab */}
      <SearchTab 
        input={input} 
        setInput={setInput} 
        sendMessage={sendMessage} 
        loading={loading} 
        isEmpty={isEmpty}
      />
    </div>

  );
}

