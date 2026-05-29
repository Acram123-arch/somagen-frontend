import { useState, useRef, useEffect } from 'react';

interface EducationLevelDropdownProps {
    value: string;
    onChange: (val: string) => void;
    hasError:boolean;
}

const eduData = [
    { value: 'O level', label: 'O level' },
    { value: 'A level', label: 'A level' }
];

export default function EducationLevelDropdown({ value, onChange,hasError }: EducationLevelDropdownProps) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter options based on search text input
    const filteredEduData = eduData.filter((item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Close dropdown automatically if user clicks anywhere outside of it
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsDropdownOpen(false);
        }
    };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="flex flex-col justify-start items-start w-[90%] space-y-1">
        <label className="font-[sans-serif] text-sm font-light text-gray-900 dark:text-gray-200 ml-1">
            Level of Education*
        </label>

        {/* Custom Dropdown Container */}
        <div className="relative w-full" ref={dropdownRef}>

            {/* Dropdown Trigger Box */}
            <div
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`font-[sans-serif] w-full h-12 border rounded-lg px-4 outline-none bg-white dark:bg-[#2a2a2a]
            text-gray-900 dark:text-white flex items-center justify-between cursor-pointer transition-colors
            ${hasError?'border-red-500 dark:border-red-700 focus:ring focus:ring-red-300':'border-gray-300 dark:border-gray-700 focus:ring focus:ring-gray-300'}
            placeholder-gray-400 min-h-[3rem] w-full rounded-md px-3 py-2`}
            >
            {!value ? (
                <span className="font-[sans-serif] text-[#686868] dark:text-gray-400 ml-1">Select level</span>
            ) : (
                <span className="font-[sans-serif] text-gray-900 dark:text-white ml-1 font-medium">
                {eduData.find((d) => d.value === value)?.label || value}
                </span>
            )}

            {/* Caret Arrow Icon */}
            <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className={`h-4 w-4 text-[#686868] dark:text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
            >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
            </div>

            {/* Dropdown List Panel */}
            {isDropdownOpen && (
            <div className="absolute z-50 w-full mt-1 bg-white dark:bg-[#1f1f1f] 
            border border-gray-200 dark:border-gray-700 rounded-md shadow-lg overflow-hidden">
                {/* Options Navigation List */}
                <ul className="max-h-60 overflow-y-auto">
                {filteredEduData.length > 0 ? (
                    filteredEduData.map((item) => {
                    const isSelected = value === item.value;
                    return (
                        <li
                        key={item.value}
                        onClick={() => {
                            onChange(item.value); // Sends selection back to main state
                            setIsDropdownOpen(false); // Snaps dropdown shut
                            setSearchTerm('');       // Flushes search field input
                        }}
                        className={`font-[sans-serif] px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors flex items-center justify-between text-[#686868] dark:text-gray-300 ${
                            isSelected ? 'bg-gray-50 dark:bg-[#2a2a2a] font-medium text-gray-900 dark:text-white' : ''
                        }`}
                        >
                        {item.label}
                        
                        {/* Checkmark Icon */}
                        {isSelected && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        )}
                        </li>
                    );
                    })
                ) : (
                    <li className="px-4 py-3 text-[#686868] text-center text-sm">No matches found</li>
                )}
                </ul>
            </div>
            )}
        </div>
        </div>
    );
}

