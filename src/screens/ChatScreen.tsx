import React, { useState, useRef, useEffect } from "react";
//import axios from "axios";
//import { ArrowUp, ArrowDown, Square, X } from "lucide-react"; // npm install lucide-react
import { ArrowDown, ArrowUp,Square} from "lucide-react";
// --- MOCKED DEPENDENCIES ---
// Replace these with your actual zustand stores and components
const useAuthStore = () => ({ user: null, error: null, modal: false, setModal: () => {} });
const useChatStore = () => ({
  subject: "General",
  sessionId: "54bdc755-03de-43c7-8ea1-e3267f27f757",
  messages: [],
  setMessages: () => {},
  fetchSessionById: () => {},
  reset: () => {}
});
const ParsText = ({ children }: { children: React.ReactNode }) => <span >{children}</span>;
const Welcome = () => <div className="text-center text-gray-500 my-10">Welcome! Ask me anything.</div>;
const Loading = () => <div className="text-sm text-gray-400 mt-1">AI is typing...</div>;
const ErrorComp = ({ retry }: { retry: () => void }) => (
  <button onClick={retry} className="text-red-500 text-sm underline mt-1">Error. Click to retry.</button>
);
const Subjects = () => <div>Subjects Component</div>;
const AuthGate = ({ isOpen, onClose }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-sm relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500">
          {/*<X size={20} />*/}
        </button>
        <h2 className="text-lg font-bold dark:text-white">Sign In Required</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Please log in to use the chat.</p>
      </div>
    </div>
  );
};
// ----------------------------

//const url = 'https://c3b4f1de898f.ngrok-free.app';

interface Message {
  role: string;
  text: string;
}

// --- SEARCH TAB COMPONENT ---
const SearchTab = ({ input, setInput, sendMessage, loading }: any) => {
  //const { user } = useAuthStore();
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

  /*const handleFocus = () => {
    if (!user) {
      setIsAuthOpen(true);
      textareaRef.current?.blur();
    }
  };*/

  const onSend = () => {
    sendMessage();
    if (textareaRef.current) textareaRef.current.style.height = "auto"; // Reset height
  };

  return (
    <div className="fixed bottom-0 left-0 right-0  
    bg-gradient-to-t from-white via-white dark:from-[#141414] dark:via-[#141414] 
    to-transparent pt-6 pb-4 px-4 md:static md: ">
      <div className="max-w-4xl mx-auto flex items-end gap-2">
        {/* Input Container */}
        <div className="flex-1 bg-white dark:bg-[#212121] rounded-3xl border-1 border-gray-300 dark:border-gray-700 focus-within:border-gray-300 dark:focus-within:border-gray-500 transition-colors shadow-sm relative flex items-end overflow-hidden">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            //onFocus={handleFocus}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Ask anything..."
            className="w-full bg-transparent max-h-[200px] min-h-[52px] py-3.5 px-6 outline-none text-gray-900 dark:text-gray-100 resize-none overflow-y-auto"
            rows={1}
          />
        </div>

        {/* Send Button */}
        <button
          disabled={!input.trim()}
          onClick={onSend}
          className={`h-[52px] w-[52px] rounded-full flex items-center justify-center transition-colors ${
            input.trim() 
              ? "bg-gray-900 text-white dark:bg-white dark:text-black hover:opacity-80" 
              : "bg-gray-400 text-white dark:bg-white dark:text-gray-600 cursor-not-allowed"
          }`}
        >
          {loading ? <Square size={18} fill="currentColor" /> : <ArrowUp size={30} />}
        </button>
      </div>
      
      <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
};

// --- MAIN CHAT SCREEN COMPONENT ---
export default function ChatScreen() {
  const { subject, 
    //sessionId
  } = useChatStore();
  const [messages, setMessages] = useState<Message[]>([]);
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
    setMessages((prev) => [...prev, userMessage]);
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

  const retry = async () => {
    // Retry logic utilizing the last user message
    sendMessage(); 
  };

  if (!subject) return <Subjects />;

  const isEmpty = messages.length === 0;

  return (
  
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#141414] text-gray-900 dark:text-gray-100 
    font-sans relative overflow-hidden">
      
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
        className={`flex-1 overflow-y-auto w-full px-4 md:px-8 pb-36 ${isEmpty ? 'flex items-center justify-center' : ''}`}
      >
        <div className="w-full max-w-4xl mx-auto flex flex-col pt-6 mx-w-full ">
          {isEmpty ? (
            <Welcome />
          ) : (
            <div className="flex flex-col gap-6">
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
                      <ParsText>{item.text}</ParsText>
                    </div>

                    {/* Loading & Error States (Appended to latest AI spot) */}
                    {!isUser && loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-2 pl-4"><Loading /></div>
                    )}
                    {!isUser && isError && !loading && index === messages.length - 1 && (
                      <div className="w-full text-left mt-2 pl-4"><ErrorComp retry={retry} /></div>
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
      {showScrollBottom && (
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
      />
    </div>

  );
}

