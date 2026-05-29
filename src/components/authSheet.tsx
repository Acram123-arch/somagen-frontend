import { useState } from 'react';
import { X } from 'lucide-react'; // Standard close icon for web

// Keep your original import names
import CreateUserSheet from './signup'
import AuthSheet from './signin';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function AuthGate({ isOpen, onClose }: Props) {
    const [signInOpen, setSignInOpen] = useState(false);
    const [signUpOpen, setSignUpOpen] = useState(false);
    const [userPhone, setUserPhone] = useState("");
    
      // handle transition between signup and signin
    const handleSignupSuccess = (phone:string)=>{
        setSignUpOpen(false); //closes signup sheet
        setUserPhone(phone); // saves phone number
        setSignInOpen(true); //opens signin sheet
    };

    const openSignin = () => {
    onClose(); // Hide this main gate modal
    // Slight delay for smooth transition (optional on web, but keeps your original logic)
    setTimeout(() => {
        setSignInOpen(true);
        }, 200);
    };

    const openSignUp = () => {
    onClose(); // Hide this main gate modal
    setTimeout(() => {
        setSignUpOpen(true);
        }, 200);
    };

    return (
    <>
      {/* AUTH GATE MODAL */}
        <div 
        className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 
            backdrop-blur-sm transition-all duration-300 ${
        isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        >
        <div 
        className="bg-white dark:bg-gray-800 w-full max-w-md rounded p-8 
        shadow-2xl relative flex flex-col items-center text-center">
        
          {/* Close Button (Recommended for Web UI) */}
            <button 
            onClick={onClose}
            className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 
            transition-colors"
            >
                <X size={24} className="text-gray-900 dark:text-gray-300" />
            </button>

            <h2 className="font-[sans-serif] mt-4 text-3xl font-extrabold text-gray-900 dark:text-white leading-tight max-w-[280px]">
                Keep track of your journey!
            </h2>
            <p className="font-[sans-serif] mt-4 text-sm text-gray-600 dark:text-gray-300 max-w-[320px] leading-relaxed">
                Track what you learned, test what you know. Learn difficult concepts faster, easier. Sign in to sync across devices and get the most from your features.
            </p>

            <button 
            onClick={openSignin}
            className="font-[sans-serif] mt-8 w-32 bg-indigo-700 hover:bg-[#4a02c7] text-white h-10
            rounded-full font-semibold transition-colors flex items-center justify-center"
            >
                Sign in
            </button>

            <p className="font-[sans-serif] mt-6 text-sm text-gray-600 dark:text-gray-300 top-3">
                Don't have an account?
            </p>

            <button 
            onClick={openSignUp}
            className="mt-2 font-[sans-serif] text-indigo-700 dark:text-indigo-300 font-semibold hover:underline"
            >
                Sign up for free
            </button>
        </div>
    </div>

    {/* CHILD MODALS 
        Make sure these components are updated to accept 'isOpen' and 'onClose' props!
    */}
    <AuthSheet
    isOpen={signInOpen} 
    onClose={() => setSignInOpen(false)} 
    initialPhone={userPhone}
    />
    <CreateUserSheet 
    isOpen={signUpOpen} 
    onClose={() => setSignUpOpen(false)} 
    onSignupSuccess={handleSignupSuccess}
    />
</>
);
}

