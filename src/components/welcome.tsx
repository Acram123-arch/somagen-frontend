import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from './state'; // Ensure this path is correct for your project

const data = [
    { label: 'Electricity', value: '1' },
    { label: 'Magnetism in Matter', value: '2' },
    { label: 'Sound Waves', value: '3' },
];

const Welcome = () => {
    const { subject } = useChatStore();
    
    // UI State
    const [showQuizOptions, setShowQuizOptions] = useState(false);
    const [selectedValues, setSelectedValues] = useState<string[]>([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

  // Ref to handle clicking outside the dropdown to close it
    const dropdownRef = useRef<HTMLDivElement>(null);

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
        setSelectedValues((prev) =>
        prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
        );
    };

    const unSelect = (value: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent opening the dropdown when clicking the X
        setSelectedValues((prev) => prev.filter((item) => item !== value));
    };

    const filteredData = data.filter((item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col items-center justify-center min-h-full w-full 
        bg-transparent dark:bg-black/5 transition-colors duration-300 font-[Poppins]">
        
        {/* Header Section */}
        <div className="w-[90%] max-w-2xl flex flex-col items-center justify-center mb-8">
            <h2 className="text-2xl sm:text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Hello! 👊
            </h2>
            <h2 className="text-2xl sm:text-xl font-semibold text-gray-800 dark:text-gray-200">
            What can I help with in {subject}?
            </h2>
        </div>

        {/* Action Section */}
        <div className="w-[90%] max-w-2xl flex flex-col items-start min-h-[30vh]">
            {!showQuizOptions ? (
            <button
                onClick={() => setShowQuizOptions(true)}
                className="py-2 px-10 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded-full 
                font-[sans-serif] font-regular text-sm sm:text-base hover:bg-gray-400 transition-all active:scale-95"
            >
                Quiz me
            </button>
            ) : (
            <div className="w-full max-w-md space-y-4">
                
                {/* Custom Multi-Select Dropdown Container */}
                <div className="relative" ref={dropdownRef}>
                
                {/* Dropdown Trigger Box */}
                <div
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="min-h-[3rem] w-full bg-[#dfdfdf] dark:bg-[#141414] border 
                    border-transparent dark:border-[#a5a4a4] rounded-md px-3 py-2 flex 
                    flex-wrap gap-2 items-center cursor-pointer transition-colors"
                >
                    {selectedValues.length === 0 && (
                    <span className="font-[sans-serif] text-[#686868] dark:text-gray-400 ml-1">Select topic</span>
                    )}
                    
                    {/* Selected Item Pills */}
                    {selectedValues.map((val) => {
                    const item = data.find((d) => d.value === val);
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
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-[#1f1f1f] 
                    border border-gray-200 dark:border-gray-700 rounded-md shadow-lg overflow-hidden">
                    
                    {/* Search Input inside Dropdown */}
                    <div className="p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#141414]">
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
                    <ul className="max-h-60 overflow-y-auto">
                        {filteredData.length > 0 ? (
                        filteredData.map((item) => (
                            <li
                            key={item.value}
                            onClick={() => toggleSelection(item.value)}
                            className={`font-[sans-serif] px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors flex items-center justify-between text-[#686868] dark:text-gray-300 ${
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
                    </div>
                )}
                </div>

                {/* Extra Info Input */}
                <input
                type="text"
                placeholder="Extra info..."
                className=" font-[sans-serif] w-full h-12 bg-[#dfdfdf] dark:bg-[#141414] 
                text-gray-800 
                dark:text-white placeholder-gray-500 dark:placeholder-gray-400  px-4 rounded-md border 
                border-transparent dark:border-[#a5a4a4] outline-none focus:ring 
                focus:ring-gray-300 transition-all text-base"
                />
                
            </div>
            )}
        </div>
        </div>
    );
    };

    export default Welcome;
