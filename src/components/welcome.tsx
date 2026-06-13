import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from './state';
import { Square, FileQuestionMark, ArrowUp,Loader2 } from 'lucide-react';
import AuthGate from "../components/authSheet";
import { useAuthStore , useTopicStore} from './state';
import FAQ from './faqs';


type Props ={
    input:string;
    setInput:React.Dispatch<React.SetStateAction<string>>;
    sendMessage:() => Promise<void>;
    loading:boolean;
    isEmpty:boolean;
}

const Welcome = ({ input, setInput, sendMessage, loading }: Props) => {
    const { subject } = useChatStore();
    const {userInfo,fetchUser} = useAuthStore();
    const {topics, fetchTopics,loadingTopics} = useTopicStore();

    // UI State
    const [showQuizOptions, setShowQuizOptions] = useState(false);
    const [selectedValues, setSelectedValues] = useState<string[]>([]);
    const [extraInfo, setExtraInfo] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const level = userInfo?.level_of_education || 'O level'
    
  // Ref to handle clicking outside the dropdown to close it
    const dropdownRef = useRef<HTMLDivElement>(null);
    // fetch user information
    useEffect(() => {
        const unsubscribe = fetchUser();

        return () => unsubscribe();
    }, []);

    // send quiz info
    const handleQuizInfo = (e:React.KeyboardEvent<HTMLInputElement>)=>{
        if (e.key==="Enter"){
            e.preventDefault();
            sendMessage();
            setExtraInfo("");
        }
    }

    
    // fetch topics
    useEffect(()=>{
        if (subject && level){
        fetchTopics(subject.toLowerCase(),level);
        };
    },[subject,level,fetchTopics]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsDropdownOpen(false);
        }
        };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleSelection = (value: string) => {
        // A-level single selection
        if (level==="A level"){
            setSelectedValues([value]);
            setIsDropdownOpen(false)
            return;
        }
        // O level multiple selections
        setSelectedValues((prev) =>
        prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
        );
    };

    const unSelect = (value: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent opening the dropdown when clicking the X
        setSelectedValues((prev) => prev.filter((item) => item !== value));
    };

    const filteredData = topics.filter((item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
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
        // send quiz
        const onSendQuiz = ()=>{
            handleFocus();
            if (selectedValues.length === 0){
                alert(`Please select ${level==="A level" ? "a construct" : "at least one topic"} for the quiz.`);
                return;
            };
            const request = `Question in topic:${selectedValues.join(",")} in subject:${subject.toLowerCase()}`;
            setInput(request)
            sendMessage();
        }
    return (
        <div className="flex flex-col flex-1 items-center justify-start min-h-full w-full pt-7
        bg-transparent dark:bg-black/5 transition-colors duration-300 font-[sans-serif]">
        
        {/* Header Section */}
        <div className="w-full px-4 max-w-2xl flex flex-col items-center justify-center mb-8">
            <p className="text-2xl sm:text-xl font-semibold text-gray-600 dark:text-white mb-2 ">
            Hello <span className='text-transparent bg-gradient-to-r from-blue-500 
        via-violet-700 to-pink-500 bg-clip-text'>{userInfo?.last_name}</span>! 👊
            </p>
            
            <p className="text-sm sm:text-sm font-semibold text-gray-600 dark:text-gray-200">
            I'm here to help you better understand any topic or question in <strong>{subject}</strong>
            </p>
        </div>

        {/* Action Section */}
        <div className="w-[90%] max-w-2xl flex flex-col items-center mb-6">
            {!showQuizOptions ? (
            <button
                onClick={() => setShowQuizOptions(true)}
                className="py-5 px-5 bg-gray-100 dark:bg-gray-600 rounded-xl justify-start items-start
                hover:bg-gray-400 transition-all active:scale-95 shadow-md/20 gap-2"
            >
                <FileQuestionMark size={22} className='text-gray-600 dark:text-white' strokeWidth={2}/>
                <p className=' font-[sans-serif] font-semibold text-xs
                text-gray-600 dark:text-white'
                >
                    Quiz me
                </p>
            </button>
            ) : (
            <div className="w-full max-w-md space-y-4">
                
                {/* Custom Multi-Select Dropdown Container */}
                <div className="relative" ref={dropdownRef}>
                
                {/* Dropdown Trigger Box */}
                <div
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="min-h-[3rem] w-[95%] bg-[#dfdfdf] dark:bg-[#141414] border 
                    border-transparent dark:border-[#a5a4a4] rounded-md px-3 py-2 flex 
                    flex-wrap gap-2 items-center cursor-pointer transition-colors"
                >
                    {selectedValues.length === 0 && (
                    <span className="font-[sans-serif] text-[#686868] dark:text-gray-400 ml-1">Select topic</span>
                    )}
                    
                    {/* Selected Item Pills */}
                    {selectedValues.map((val) => {
                    const item = topics.find((d) => d.value === val);
                    return (
                        <span
                        key={val}
                        className="font-[sans-serif] flex items-center gap-2 bg-gray-300 dark:bg-gray-500 text-gray-900 dark:text-white px-3 py-1 rounded-md text-sm shadow-sm"
                        >
                        {item?.label}
                        <button
                            onClick={(e) => unSelect(val, e)}
                            className="hover:text-red-500 transition-colors focus:outline-none"
                        >
                            {/* X Icon */}
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        </span>
                    );
                    })}
                </div>

                {/* Dropdown List */}
                {isDropdownOpen && (
                    <div className="absolute z-10 w-[95%] mt-1 bg-white dark:bg-[#1f1f1f] 
                    border border-gray-200 dark:border-gray-700 rounded-md shadow-lg overflow-hidden">
                    
                    {/* Search Input inside Dropdown */}
                    <div className="p-2 border-b border-gray-200 dark:border-gray-700 
                    bg-gray-50 dark:bg-[#141414]">
                        <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="font-[sans-serif] w-full bg-gray-200 dark:bg-[#2a2a2a] text-gray-900 dark:text-white 
                        px-3 py-2 rounded-md outline-none border border-transparent focus:border-gray-300 transition-colors placeholder-[#686868]"
                        />
                    </div>

                    {/* Options */}
                    {loadingTopics ? (
                            (<Loader2 size={32} className="animate-spin text-[#5b03f3] dark:text-gray-300"/>)
                        ) : (
                    <ul className="max-h-60 overflow-y-auto">
                        {filteredData.length > 0 ? (
                        filteredData.map((item) => (
                            <li
                            key={item.value}
                            onClick={() => toggleSelection(item.value)}
                            className={`font-[sans-serif] px-4 py-3 cursor-pointer truncate whitespace-nowrap hover:bg-gray-100 
                                dark:hover:bg-[#2a2a2a] transition-colors flex items-center justify-between 
                                text-[#686868] dark:text-gray-300 ${
                                selectedValues.includes(item.value) ? 'bg-gray-50 dark:bg-[#2a2a2a] font-medium' : ''
                            }`}
                            >
                            {item.label}
                            {selectedValues.includes(item.value) && (
                                <svg xmlns="http://www.w3.org/2000/svg" className=" h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            )}
                            </li>
                        ))
                        ) : (
                        <li className="px-4 py-3 text-[#686868] text-center">No topics found</li>
                        )}
                    </ul>
                        )}
                    </div>
                )}
                </div>

                {/* Extra Info Input */}
                <input
                type="text"
                placeholder="Extra info..."
                value={extraInfo}
                onChange={(e)=>setExtraInfo(e.target.value)}
                onKeyDown={handleQuizInfo}
                className=" font-[sans-serif] w-[95%] mr-5 h-12 bg-[#dfdfdf] dark:bg-[#141414] 
                text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400  
                px-4 rounded-md border border-transparent dark:border-[#a5a4a4] outline-none focus:ring 
                focus:ring-gray-300 transition-all text-base"
                />
                {/* Send quiz button */}
                <button
                onClick={onSendQuiz}
                className='rounded-xl border-2 p-2 border-gray-300 dark:hover:bg-gray-700 
                hover:bg-gray-300 hover:border-gray-400'
                >
                    <span 
                    className='font-[sans-serif] text-sm font-semibold text-gray-600
                    dark:text-gray-300'
                    >
                        Start Quiz
                    </span>
                </button>
                
            </div>
            )}
        </div>
        {/*chat Area text input */}
        <div className='min-h-41 bg-black w-[96%] md:w-[95%] p-0.5 rounded-2xl bg-gradient-to-r from-blue-500
        via-violet-700 to-pink-500 items-center justify-center flex'>
            <div className="bg-white dark:bg-gray-800
            rounded-[calc(1rem-2px)] w-full md:w-full min-h-40 relative "
            >
                <div className=" flex flex-col p-2 items gap-2">
                    {/* Input Container */}
                    <div className="flex-1 bg-gradient rounded 
                    overflow-y-auto no-scrollbar ">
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
                        placeholder={`Ask singularity about ${subject}`}
                        className=" font-[sans-serif] w-full bg-transparent max-h-[80px] min-h-[45px] py-3 pl-4 pr-14 outline-none 
                        text-gray-900 dark:text-gray-100 resize-none"
                        rows={1}
                    />
                </div>

                    {/* Send Button */}
                <button
                    disabled={!input.trim()}
                    onClick={onSend}
                    className={`h-[40px] w-[40px] rounded-full flex items-center mr-1 absolute bottom-2 right-2 shrink-0 justify-center items-center transition-colors ${
                        input.trim()
                        ? "bg-gray-900 text-white dark:bg-white dark:text-black hover:opacity-80" 
                        : "bg-gray-400 text-white dark:text-gray-400 dark:bg-transparent border-2 border-gray-400 dark:text-white cursor-not-allowed"
                    }`}
                    >
                    {loading ? <Square size={18} fill="currentColor" strokeWidth={3}/> : <ArrowUp size={20} strokeWidth={3} />}
                </button>
            </div>
        </div>        
        <AuthGate isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
    {/*Extra information*/}
    <div 
    className='bg-white shadow-md/30 dark:bg-gray-800 w-[98%] mt-13 rounded-2xl mr-3 gap-3 flex flex-col items-center
    justify-center'
    >
        <span className='font-[sans-serif] font-bold mt-3 text-xl text-gray-600 w-[90%] dark:text-white'>Here's why you should give it a try:</span>
        <p className='font-[sans-serif] font-regular text-center w-[90%] text-gray-600 dark:text-white text-sm'>
            Are you struggling with homework, preparing for exams, or just curious about certain concepts? Singularity AI 
            provides interactive tutoring that adapts to your unique learning style. Dive deep into your particular concepts with instant
            access to expert knowledge, detailed explanations, and step-by-step guidance on complex concepts.
        </p>
        <span className='font-[sans-serif] w-[90%] text-gray-600 dark:text-white font-semibold text-sm mt-3'>SINGULARITY FAQs - HOW IT WORKS & WHAT YOU CAN DO</span>
        <FAQ/>
    </div>
    </div>
    );
    };

    export default Welcome;
