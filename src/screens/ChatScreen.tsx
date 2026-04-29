import React, { useState, useRef, useEffect } from "react";
//import axios from "axios";
//import { ArrowUp, ArrowDown, Square, X } from "lucide-react"; // npm install lucide-react
import { ArrowDown, ArrowUp,Square} from "lucide-react";
import AuthGate from "../components/authSheet";
import LLMResponseRenderer from "../utils/textParser";
import Welcome from "../components/welcome";
import Error from "../components/error";
import { useChatStore } from "../components/state";
import Loading from "../components/loading";
// --- MOCKED DEPENDENCIES ---
// Replace these with your actual zustand stores and components
const useAuthStore = () => ({ user: null, error: null, modal: false, setModal: () => {} });
/*const useChatStore = () => ({
  subject: "General",
  sessionId: "54bdc755-03de-43c7-8ea1-e3267f27f757",
  messages: [],
  setMessages: () => {},
  fetchSessionById: () => {},
  reset: () => {}
});
*/
//const Loading = () => <div className="text-sm text-gray-400 mt-1">AI is typing...</div>;
/*const ErrorComp = ({ retry }: { retry: () => void }) => (
  <>
  <button onClick={retry} className="text-red-500 text-sm underline mt-1">Error. Click to retry.</button>
  </>
);*/
//const Subjects = () => <div>Subjects Component</div>;

// ----------------------------

//const url = 'https://c3b4f1de898f.ngrok-free.app';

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
            placeholder="Ask anything..."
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
              : "bg-gray-400 text-white dark:bg-indigo-400 dark:text-white cursor-not-allowed"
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
  const { 
    messages,
  } = useChatStore();
  const setMessages = useChatStore((state)=>state.setMessages)
  //const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  
  const { error, modal} = useAuthStore();
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
/*
  useEffect(() => {
    fetchSessionById(sessionId);
  }, [sessionId, fetchSessionById]);
  */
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

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", text: input };
    setMessages([...messages, userMessage]);
    setLoading(true);
    setInput("");
    setIsError(false);

    try {
      /*const data = {
        chat: { message: input, session_id: sessionId },
        user_id: { uid: "AudchXkDkpaC7eOkFJmNMH9ACP12" }
      };
      
      const response = await axios.post(`${url}/query/`, data, {
        headers: { "Content-Type": "application/json" }
      });
      */
      //const aiMessage: Message = { role: "agent", text: response.data.final_response };
      //setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  /*const retry = async () => {
    // Retry logic utilizing the last user message
    sendMessage(); 
  };*/

  //if (!subject) return <Subjects />;

  const isEmpty = messages.length === 0;

  return (
  
  <div className={`flex flex-col ${isEmpty?'min-h-full':'h-full'} w-full bg-white dark:bg-[#141414] text-gray-900 dark:text-gray-100 
    font-sans relative overflow-hidden`}>
      
      {/* Offline/Error Modal */}
      {error && modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl relative">
            <button /*onClick={() => setModal(false)}*/ className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-white">
              {/*<X size={24} />*/}
            </button>
            <h3 className="text-xl font-bold mt-2 text-center">Heads up, you are offline</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-3 text-center text-sm">
              Some features may not work correctly. {error}
            </p>
          </div>
        </div>
      )}

      {/* Chat Area Container */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto min-h-0 w-full px-4 md:px-8 pb-36 ${isEmpty ? 'flex items-center justify-center' : ''}`}
      >
        <div className="w-full max-w-4xl mx-auto flex flex-col pt-5 mx-w-full h-full ">
          {isEmpty ? (
            <Welcome 
            input={input} 
            setInput={setInput} 
            sendMessage={sendMessage} 
            loading={loading} 
            isEmpty={isEmpty}
            />
          ) : (
            <div className="flex flex-col gap-6 pb-10">
              {messages.map((item, index) => {
                const isUser = item.role === "user";
                return (
                  <div key={index + item.text} className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
                    <div 
                      className={`max-w-[85%] md:max-w-[75%] px-5 py-3 rounded-2xl ${
                        isUser 
                          ? "bg-gray-100 dark:bg-[#2f2f2f] text-black text-left break-words dark:text-white rounded-br-sm" 
                          : "bg-transparent text-gray-900 dark:text-gray-100"
                      }`}
                    >
                      <LLMResponseRenderer content={item.text}/>
                    </div>

                    {/* Loading & Error States (Appended to latest AI spot) */}
                    {!isUser && loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-2 pl-4"><Loading /></div>
                    )}
                    {!isUser && isError && !loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-2 pl-4"><Error sendMessage={sendMessage}/></div>
                    )}
                  </div>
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

