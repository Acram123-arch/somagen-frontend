import { useState } from 'react';

export default function FAQ() {
  // We store the index of the currently open dropdown. 
  // Set it to 0 so the first item is open by default.
    //const [openIndexes, setOpenIndexes] = useState([-1]);
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const faqs = [
        {
        id:0,
        question: "What can the Singularity AI help me with?",
        answer: "It guides you step by step through problems, explains concepts in plain language, and gives practice questions so you learn the process—not just the final answer."
        },
        {
        id:1,
        question: "Will it show the steps or cite resources?",
        answer: "Yes, it breaks down the problem into manageable steps and can provide links to relevant resources if needed."
        },
        {
        id:2,
        question: "Is it okay to use this for homework?",
        answer: "Absolutely! It's designed to help you understand your homework better, not just give you the answers."
        },
        {
        id:3,
        question: "Can it provide standard scenario questions?",
        answer: "Yes, it can provide scenario questions as required by UNEB and score guides."
        }
    ];

    const handleToggle = (id: number) => {
        // If clicking the already open item, close it (set to null). Otherwise, open the clicked item.
        setOpenIndex((prev)=> (prev === id ? null: id));
        console.log("clicked button of index:",id)
        /* setOpenIndexes((prev)=>{
            if (prev.includes(index)){
                return prev.filter((i)=> i!== index)
            }
            return [...prev, index];
        });*/
    };

    return (
        <div className="flex justify-center p-6 font-sans w-full">
        <div className="w-full flex flex-col gap-4 justify-center items-center">
            
            {faqs.map((item) => {
            const isOpen = openIndex===item.id;

            return (
                <div key={item.id} className="flex flex-col w-full">
                
                {/* Dropdown Header */}
                    <button
                        onClick={()=>handleToggle(item.id)}
                        className={`flex items-center w-full p-3 transition-colors duration-300 focus:outline-none ${
                        isOpen 
                            ? 'bg-gray-500 dark:bg-[#181533] rounded-t-xl' // Darker background when open
                            : 'bg-gray-500 dark:bg-[#1e193b] rounded-xl hover:bg-gray-600 dark:hover:bg-[#231d45]' // Closed background
                        }`}
                    >
                        <div className="flex-1 text-center text-sm text-white text-[1.1rem] leading-snug pr-2">
                        {item.question}
                        </div>
                        
                        {/* Chevron Icon */}
                        <svg
                        className={`w-6 h-6 text-white transform transition-transform duration-300 shrink-0 ${
                            isOpen ? 'rotate-180' : 'rotate-0'
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {/* Dropdown Body / Answer */}
                    {/* The grid-rows transition creates the smooth expanding animation */}
                    <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                        isOpen ? 'max-h-40 opacity-100 translate-y-0' : 'max-h-0 opacity-0 translate-y-2'
                        }`}
                    >
                        <div className=" bg-gray-400 dark:bg-[#2a2652] text-[#ffffff] dark:text-[#e2e1ec] p-5 text-[1.05rem] 
                        leading-relaxed rounded-b-xl border-t border-[#1e193b]/50 text-left text-sm">
                            {item.answer}
                        </div>
                    </div>
                    
                    </div>
                );
                })}

            </div>
        </div>
    );
}

