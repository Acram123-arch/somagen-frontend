import { useState } from "react";
import {Loader2,X} from 'lucide-react';
import { useAuthStore } from "./state";

interface Props {
    isOpen:boolean;
    onClose:()=>void;
}


export default function AuthSheet({isOpen,onClose}:Props){
    const   [phone, setPhone]  = useState("");

    const {confirm,signInWithPhoneNumber,confirmCode,error,loading,code,setCode} = useAuthStore();
    const prefix = "+256";
    const handlePhoneChange =  (e:React.ChangeEvent<HTMLInputElement>)=>{
        const text  =  e.target.value;
        if(text.length<prefix.length && text!=="") return;
        setPhone(text);
    };
    const handleAuth = async()=>{
        await confirmCode();
        if (!loading&&!error){
            onClose();
            alert("Signed in successfully");
        }
    };
    if (!isOpen) return null;
    
    return(
        <div
        className="fixed inset-0 z-[50] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
        >
            <div
            className="bg-white dark:bg-gray-800 w-full max-w-md rounded-lg p-8 shadow-2x1 
            relative flex flex-col items-center border border-gray-400"
            >
                {/*Close Button*/}
                <button
                onClick={onClose}
                className="absolute top-1 right-1 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                    <X size={20} className="text-gray-600 dark:text-white"/>
                </button>
                <h2 className="text-2xl font-bold text-center mt-4 mb-6 leading-tight dark:text-white">Log in with your mobile phone number</h2>
                {/*Firebase Recaptcha Container*/}
                <div id="recaptcha-container" className="mb-4"> </div>

                {!confirm?(
                    <div
                    className="w-full flex flex-col items-center gap-4"
                    >
                        <input
                        type='tel'
                        placeholder="Enter phone number"
                        value={phone}
                        onFocus={()=>{if(phone==="") setPhone(prefix);}}
                        onChange={handlePhoneChange}
                        className="w-full max-w-[300px] h-12 border border-gray-300 dark:border-gray-700 
                        rounded-xl px-4 focus:ring focus:ring-gray-300 outline-none bg-transparent 
                        dark:text-white"
                        />
                        {!loading?(
                            <button
                            onClick={()=>signInWithPhoneNumber(phone,'recaptcha-container')}
                            className="w-full max-w-[300px] bg-gradient-to-r
                            from-blue-600 via-blue-800 to-blue-600 text-white hover:to-blue-800
                            h-12  rounded-xl font-semibold transition-colors"
                            >
                                send Code
                            </button>
                        ):(
                            <Loader2 size={32} className="animate-spin text-[#5b03f3] dark:text-gray-300"/>
                        )}
                        {error &&(
                            <p
                            className="text-red-500 text-sm font-medium text-center"
                            >Something went wrong!</p>
                        )}
                    </div>
                ):(
                    <div
                    className="w-full flex flex-col items-center gap-4"
                    >
                        <input
                        type='text'
                        placeholder="Enter 6-digit code"
                        value={code}
                        onChange={(e)=>setCode(e.target.value)}
                        className="w-full max-w-[300px] h-12 border border-gray-300 dark:border-gray-700 
                        rounded-xl px-4 focus:ring-2 focus:ring-[#5b03f3] outline-none bg-transparent 
                        dark:text-white text-center tracking-widest"
                        />
                        {!loading?(
                            <button
                            onClick={handleAuth}
                            className="w-full max-w-[300px] bg-[#5b03f3] hover:bg-[#4a02c7] text-white 
                            h-12  rounded-xl font-semibold transition-colors"
                            >Confirm code</button>
                        ):(
                            <Loader2 size={32} className="animate-spin text-[#5b03f3] dark:text-gray-300"/> 
                        )}
                        {error && (
                            <p
                            className="text-red-500 text-sm font-medium text-center"
                            >{error}</p>
                        )}
                    </div>
                )}

            </div>
        </div>
    )

}