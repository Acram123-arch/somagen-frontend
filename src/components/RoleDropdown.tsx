import { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface RoleDropdownProps {
    value: string;
    onChange: (val: string) => void;
    hasError: boolean;
}

// Values must match the backend UserRole enum
const roleData = [
    { value: 'STUDENT', label: 'Student' },
    { value: 'TEACHER', label: 'Teacher' }
];

// The label ("I am a") is rendered by the parent form, like the other fields, so this
// component is just the control. It also fills the full width of its row now (was 90%).
export default function RoleDropdown({ value, onChange, hasError }: RoleDropdownProps) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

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

    // Close on Escape
    useEffect(() => {
        if (!isDropdownOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsDropdownOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isDropdownOpen]);

    const selectedLabel = roleData.find((d) => d.value === value)?.label || value;

    return (
        <div className="relative w-full text-left" ref={dropdownRef}>

            {/* Trigger (same look as the text fields) */}
            <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                className={`w-full h-10 px-3 flex items-center justify-between gap-2 rounded-lg border bg-[#FAF9F5] dark:bg-white/5 text-[16px] text-left outline-none transition-colors focus:ring-2 focus:ring-black/10 dark:focus:ring-violet-500/20 ${
                    hasError
                        ? 'border-red-500 focus:border-red-500'
                        : isDropdownOpen
                            ? 'border-black dark:border-violet-500'
                            : 'border-black/10 dark:border-white/10 focus:border-black dark:focus:border-violet-500'
                }`}
            >
                {!value ? (
                    <span className="text-gray-400 dark:text-gray-500">Select role</span>
                ) : (
                    <span className="text-gray-900 dark:text-white">{selectedLabel}</span>
                )}

                <ChevronDown
                    size={16}
                    className={`shrink-0 text-black dark:text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Options panel */}
            {isDropdownOpen && (
                <div className="absolute z-50 w-full mt-1.5 bg-white dark:bg-[#1c1c1f] border border-black/10 dark:border-white/10 rounded-lg shadow-lg shadow-black/10 overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top">
                    <ul role="listbox" className="max-h-60 overflow-y-auto p-1">
                        {roleData.map((item) => {
                            const isSelected = value === item.value;
                            return (
                                <li
                                    key={item.value}
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(item.value); // Sends selection back to main state
                                        setIsDropdownOpen(false);
                                    }}
                                    className={`h-9 px-3 rounded-md cursor-pointer flex items-center justify-between text-sm transition-colors ${
                                        isSelected
                                            ? 'bg-black/[0.05] dark:bg-white/10 text-black dark:text-white font-medium'
                                            : 'text-gray-700 dark:text-gray-300 hover:bg-black/[0.04] dark:hover:bg-white/5'
                                    }`}
                                >
                                    {item.label}
                                    {isSelected && <Check size={14} strokeWidth={2.5} className="text-black dark:text-violet-400" />}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}
