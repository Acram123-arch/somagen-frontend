import { useEffect, useRef, useState } from "react";
import {Loader2,X,Circle} from 'lucide-react';
import { useAuthStore } from "./state";
import {auth} from "../utils/firebase.ts";
interface Props {
    isOpen:boolean;
    onClose:()=>void;
    initialPhone?:string; 
}


export default function AuthSheet({isOpen,onClose,initialPhone}:Props){
    const   [phone, setPhone]  = useState("");
    // add timer state tracking (2 minutes)
    const [timer,setTimer] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval>| null>(null);
    const {confirm,SignInWithPhoneNumber,confirmCode,error,loading,code,setCode,setUser,resendTimeout} = useAuthStore();
    const prefix = "+256";
    
    // Countdown Effect Logic
    useEffect (()=>{
        if (timer>0){
            intervalRef.current = setInterval(()=>{
                setTimer((prev)=>prev - 1)
            },1000);
        } else if (timer === 0 && intervalRef.current){
            clearInterval(intervalRef.current);
        };
        return ()=>{
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    },[timer]);
    
    //Reset timer when modal opens/closes cleanly
    useEffect(()=>{
        if (!isOpen || !resendTimeout){
            return;
        }
        //Function to calculate diff
        const calculateTimeLeft = ()=>{
            const diff = Math.max(0, Math.round((resendTimeout-Date.now())/1000));
            setTimeLeft(diff)
            return diff;
        }
        const initialDiff = calculateTimeLeft();

        let intervalId: number | null = null;
        if (initialDiff >0){
            intervalId = window.setInterval(()=>{
                const currentDiff = calculateTimeLeft();
                if (currentDiff <= 0 && intervalId){
                    window.clearInterval(intervalId);
                }
            },1000);
        }
        return ()=>{
            if (intervalId) window.clearInterval(intervalId);
        }
    },[isOpen,resendTimeout]);

    useEffect(()=>{
        if(initialPhone){
            setPhone(initialPhone);
        }
    },[initialPhone]);
    
    const handlePhoneChange =  (e:React.ChangeEvent<HTMLInputElement>)=>{
        const text  =  e.target.value;
        if(text.length<prefix.length && text!=="") return;
        setPhone(text);
    };

    // centralized wrapper for triggering the SMS transmission
    const triggerSmsSend = async ()=>{
        if (!navigator.onLine){
            alert("You are offline");
            return;
        }

        const success = await SignInWithPhoneNumber(phone,'recaptcha-container');
        if (success){
            setTimer(120);
        }
    };

    // Helper to format remaining seconds into 01:45 style layouts
    const formatTime = (seconds:number)=>{
        const mins = Math.floor(seconds/60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
    }
    
    const handleAuth = async()=>{
        
        await confirmCode();
        if (!confirm) return;
        try {
            await confirm.confirm(code);
            onClose();
            setUser(auth.currentUser);
            alert("Signed in successfully");

        } catch (error:any) {
            console.error("An error occurred during authentication. Please try again.");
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
                            {
                                <button
                                onClick={triggerSmsSend}
                                disabled={loading}
                                className="font-[sans-serif] w-full max-w-[300px] bg-gradient-to-r
                                from-blue-600 via-blue-800 to-blue-600 text-white hover:to-blue-800
                                h-12  rounded-xl font-semibold transition-colors items-center justify-center flex"
                                >
                                    {!loading?'send Code':<Loader2 size={32} className="animate-spin text-white"/>}
                                </button>
                            }
                            {error &&(
                                <p
                                className="font-[sans-serif] text-red-500 text-sm font-medium text-center"
                                >{error}</p>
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
                            {
                                <button
                                onClick={handleAuth}
                                disabled={loading}
                                className="font-[sans-serif] w-full max-w-[300px] bg-[#5b03f3] hover:bg-[#4a02c7] text-white 
                                h-12  rounded-xl font-semibold transition-colors items-center justify-center flex"
                                >{!loading?'Confirm Code':<Loader2 size={32} className="animate-spin text-white"/>}</button>
                            }
                            {/* Dynamic CountDown UI Element */}
                            <div
                            className="text-sm font-[sans-serif] p-2"
                            >
                                {timeLeft >0?(
                                    <p className="text-gray-500 dark:text-gray-400 font-[sans-serif] text-sm">
                                        Didn't receive code? Resent in <span className="font-mono font-bold text-[#5b03f3] dark:text-indigo-400">{formatTime(timer)}</span>
                                    </p>
                                ):(
                                    <button
                                    onClick={triggerSmsSend}
                                    disabled={loading}
                                    className="text-[#5b03f3] dark:text-indigo-400 font-semibold underline hover:text-[#4a02c7] disabled:opacity-50"
                                    >
                                        Resend Code
                                    </button>
                                )}

                            </div>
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