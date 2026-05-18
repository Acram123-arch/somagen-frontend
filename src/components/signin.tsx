import { useState } from "react";
import {Loader2,X,Circle} from 'lucide-react';
import { useAuthStore } from "./state";
import {auth} from "../utils/firebase.ts";
interface Props {
    isOpen:boolean;
    onClose:()=>void;
}


export default function AuthSheet({isOpen,onClose}:Props){
    const   [phone, setPhone]  = useState("");

    const {confirm,signInWithPhoneNumber,confirmCode,error,loading,code,setCode,setUser} = useAuthStore();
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
            setUser(auth.currentUser);
            alert("Signed in successfully");

        }
    };
    const points = [
        "Learn the toughest concepts covered in your class with step-by step video tutorials",
        "Become exam ready with thousands of exam-like scenario practice questions and step-by-step solutions as required by UNEB",
        "Spend less time studying - focus your study time with our content recommendations based on your textbook."
    ]
    if (!isOpen) return null;
    
    return(
        <div
        className="fixed inset-0 z-[50] flex items-center justify-center bg-black/30 backdrop-blur-sm"
        >
            <div
            className="bg-white dark:bg-gray-600 w-full h-full
        flex overflow-y-auto items-stretch
        transform transition-transform duration-300 sm:translate-y-0"
            >
            {/*explain*/}
                <div className='hidden sm:block flex-1 flex-col w-[40%] bg-linear-45 from-slate-900 
                via-slate-900 to-pink-900 h-full p-5'>
                    <p className='text-gray-300 md:p-3 font-[sans-serif] text-md font-bold'>Join Singularity for free</p>
                    <p className='text-gray-300 text-md font-[sans-serif]'>Discover how we help students get better grades.</p>
                    <ul className='space-y-4'>
                        {points.map((point,index)=>(
                            <li key={index} className='flex items-start gap-2 w-[90%] ml-5'>
                                {/*bullet*/}
                                <Circle size={8} className='text-gray-300 mt-2 flex-shrink-0'/>
                                {/*text*/}
                                <p className='text-gray-300 leading-relaxed text-left font-[sans-serif] text-sm'>{point}</p>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-transparent h-full flex-1 p-8">
                    {/*Close Button*/}
                    <button
                    onClick={onClose}
                    className="absolute top-3 right-3 p-4 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                        <X size={20} className="text-gray-600 dark:text-white"/>
                    </button>
                    <h2 className="font-[sans-serif] text-2xl font-bold text-center mt-4 mb-6 leading-tight dark:text-white">Log in with your mobile phone number</h2>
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
                            className="font-[sans-serif] w-full max-w-[300px] h-12 border border-gray-300 dark:border-gray-700 
                            rounded-xl px-4 focus:ring focus:ring-gray-300 outline-none bg-transparent 
                            dark:text-white"
                            />
                            {!loading?(
                                <button
                                onClick={()=>{ if (!navigator.onLine){
                                                alert("You are offline")
                                                return
                                            }signInWithPhoneNumber(phone,'recaptcha-container')}}
                                className="font-[sans-serif] w-full max-w-[300px] bg-gradient-to-r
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
                                className="font-[sans-serif] text-red-500 text-sm font-medium text-center"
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
                                className="font-[sans-serif] w-full max-w-[300px] bg-[#5b03f3] hover:bg-[#4a02c7] text-white 
                                h-12  rounded-xl font-semibold transition-colors"
                                >Confirm code</button>
                            ):(
                                <Loader2 size={32} className="animate-spin text-[#5b03f3] dark:text-gray-300"/> 
                            )}
                            {error && (
                                <p
                                className="font-[sans-serif] text-red-500 text-sm font-medium text-center"
                                >{error}</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )

}