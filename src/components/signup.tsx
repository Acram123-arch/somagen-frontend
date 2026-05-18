import React, { useState } from 'react';
import { Circle, Eye, EyeOff, X } from 'lucide-react';
import EducationLevelDropdown from './educLevel';
import api from '../services/api';
import { Loader2 } from 'lucide-react';
interface Props {
    isOpen: boolean;
    onClose: () => void;
}
type UserInfo = {
    first_name:string;
    last_name:string;
    phone_number:string;
    level_of_education:string;
    uid:string;
}

export default function CreateUserSheet({ isOpen, onClose }: Props) {
  // Fixed state management: separated the inputs
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [EducLevel, setEducLevel] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const prefix = "+256";

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    // Prevent user from deleting the country code
    if (text.length < prefix.length && text !== "") return;
    setPhone(text);
    };

    const signupUser = async()=>{
        setLoading(true)
        if (!navigator.onLine){
            alert("You are offline")
            setLoading(false)
            return
        }
        try{
            const userData = {
            first_name:firstName.toUpperCase(),
            last_name:lastName.toUpperCase(),
            phone_number:phone,
            password:password,
            level_of_education:EducLevel,
            };
            const response = await api.post<UserInfo>(`/signup/`, userData, {
            headers: { "Content-Type": "application/json" }
            });
            alert(`${response.data.last_name} created Successfully`)
        } catch(err:any){
            alert(`Sign up failed`);
        } finally{
            setLoading(false)
        }
        

    }

    const points = [
        "Learn the toughest concepts covered in your class with step-by step video tutorials",
        "Become exam ready with thousands of exam-like scenario practice questions and step-by-step solutions as required by UNEB",
        "Spend less time studying - focus your study time with our content recommendations based on your textbook."
    ]
    return (
    <div 
    className={`fixed inset-0 z-[110] flex items-stretch 
        p-0 bg-black/50 backdrop-blur-sm transition-all duration-300 ${
        isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
    }`}
    >
        <div className="bg-white dark:bg-gray-600 w-full min-h-0
        flex flex-row items-stretch overflow-y-auto transform transition-transform 
        duration-300 sm:translate-y-0" >
        
        {/*explain*/}
            <div className='hidden sm:block flex-1 flex-col bg-linear-45 from-slate-900 
            via-slate-900 to-pink-900 min-h-full'>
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
        {/*sing up content*/}
        <div className='bg-transparent min-h-full flex-1'>
        {/* Close Button */}
        <button 
        onClick={onClose}
        className="absolute top-3 right-3 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 
        transition-colors"
        >
            <X size={24} className="text-gray-600 dark:text-gray-300 " />
        </button>

        <h2 className="text-3xl font-sans font-bold text-center text-gray-900 dark:text-white mt-2 mb-6 p-4 md:p-5">
            Create your account
        </h2>

        <div className="flex flex-col justify-center items-center w-full gap-4">
        
          {/* First Name */}
            <div className="flex flex-col justify-start items-start w-[90%]">
            <label className="font-[sans-serif] text-sm font-light text-gray-900 dark:text-gray-200 mb-1 ml-1">
                First name*
            </label>
            <input
            type="text"
            placeholder="Enter First name :"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="font-[sans-serif] w-full h-12 border border-gray-300 dark:border-gray-700 rounded-lg px-4 focus:ring 
            focus:ring-gray-300 outline-none bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-white 
            placeholder-gray-400"
            />
        </div>

          {/* Last Name */}
        <div className="flex flex-col justify-start items-start w-[90%]">
            <label className=" font-[sans-serif] text-sm font-light text-gray-900 dark:text-gray-200 mb-1 ml-1">
                Last name*
            </label>
            <input
            type="text"
            placeholder="Enter last name :"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="font-[sans-serif] w-full h-12 border border-gray-300 dark:border-gray-700 rounded-lg px-4 
            focus:ring focus:ring-gray-300 outline-none bg-white dark:bg-[#2a2a2a] text-gray-900 
            dark:text-white placeholder-gray-400"
            />
        </div>

          {/* Phone Number */}
        <div className="flex flex-col justify-start items-start w-[90%]">
            <label className="font-[sans-serif] text-sm font-light text-gray-900 dark:text-gray-200 mb-1 ml-1">
                Phone number*
            </label>
            <input
            type="tel"
            placeholder="Enter phone number : +256..."
            value={phone}
            onFocus={() => {
                if (phone === "") setPhone(prefix);
            }}
            onChange={handlePhoneChange}
            className="font-[sans-serif] w-full h-12 border border-gray-300 dark:border-gray-700 rounded-lg px-4 
            focus:ring focus:ring-gray-300 outline-none bg-white dark:bg-[#2a2a2a] text-gray-900 
            dark:text-white placeholder-gray-400"
            />
        </div>
          {/* Education Level */}
        
        <EducationLevelDropdown value={EducLevel} onChange={setEducLevel}/>
          {/* Password */}
        <div className="flex flex-col justify-start items-start w-[90%]">
            <label className="font-[sans-serif] text-sm font-light text-gray-900 dark:text-gray-200 mb-1 ml-1">
                Password*
            </label>
            <div className='flex relative font-[sans-serif] w-full h-12 border border-gray-300 dark:border-gray-700 
            rounded-lg px-4 focus:ring focus:ring-gray-300 bg-white dark:bg-[#2a2a2a]
                '>
                <input
                type={showPassword?"text":"password"}
                placeholder="Enter Password :"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-[80%] outline-none dark:text-white placeholder-gray-400   text-gray-900 p-2"
                />
                <button
                type='button'
                className='absolute right-3 top-1/2 -translate-y-1/2'
                onClick={()=>setShowPassword(!showPassword)}

                >
                    {showPassword?<EyeOff className='text-gray-400'/>:<Eye className='text-gray-400'/>}
                </button>
            </div>
        </div>

          {/* Submit Button */}
        {!loading?(<button
        onClick={signupUser}
        className="font-[sans-serif] w-[80%] mx-auto bg-[#5b03f3] bg-indigo-500
        hover:bg-[#4a02c7] text-white h-10 rounded-full font-semibold 
        text-lg mt-4 transition-colors flex items-center justify-center shadow-lg"
        >
            Create
        </button>):(
            <Loader2 size={32} className="animate-spin text-[#5b03f3] dark:text-gray-300"/>
        )}
        </div>

        {/* Footer Text */}
        <div className="mt-20 mb-4">
            <p className="font-[sans-serif] text-xs text-center text-gray-600 
            dark:text-gray-400 px-4 leading-relaxed">
                By signing up, you agree to our Terms of use and acknowledge our Privacy notice.
            </p>
        </div>
        </div> 
    </div>
</div>
);
}
