import { GraduationCap, LogOut, Phone, Rocket } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from './state';
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from '../utils/firebase';
import { doc, getDoc } from 'firebase/firestore';

type UserData = {
    first_name:string;
    last_name:string;
    phone_number:string;
    level_of_education:string;
    uid:string;
}

const Profile = () => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const {signOut,user} = useAuthStore();
    const  [userInfo, setUserInfo]  =  useState<UserData|null>(null)
    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event:any) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            setIsOpen(false);
        }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
            const docRef = doc(db,"users",user.uid);
            try {
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setUserInfo(docSnap.data() as UserData);
                } else {
                    console.log("No such document!");
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        }
    });

    return () => unsubscribe();
    }, []);
    const handleLogOut = async ()=>{
        try{
            await signOut();
            setIsOpen(false);
            alert("Logged out successfully");
        }catch(error){
            console.error("Error logging out:", error);
            alert("Error logging out. Please try again.");
        }
    }

    return (
        user&&(
        <div className="relative inline-block" ref={dropdownRef}>
        {/* Avatar Button */}
        <button
            onClick={() => {setIsOpen(!isOpen);console.log("button clicked")}}
            id="dropdownUserAvatarButton"
            className="font-[sans-serif] flex text-sm bg-blue-900 w-[35px] h-[35px] justify-center items-center
            rounded-full md:me-0 hover:bg-blue-800 transition-all"
            type="button"
            aria-expanded={isOpen}
        >
            <span className="sr-only">Open user menu</span>
            <span className='font-medium text-white leading-none'>{userInfo?.first_name[0]}{userInfo?.last_name[0]}</span>
        </button>

        {/* Dropdown menu */}
        {isOpen && (
            <div
            id="dropdownAvatar"
            className="z-[100] absolute left-0 mt-2 bg-white
            dark:bg-slate-700 border dark:border-default-medium border-gray-300 rounded-xl shadow-lg
            max-w-[18rem] w-[calc(100vw-2rem)]"
            >
            <div className="p-2">
                <div className="flex items-center px-2.5 p-2 space-x-1.5 text-sm bg-neutral-secondary-strong rounded">
                <button className='font-[sans-serif] w-[35px] h-[35px] rounded-full bg-blue-900 justify-center items-center'>
                    <span className='font-medium text-white leading-none'>{userInfo?.first_name[0]}{userInfo?.last_name[0]}</span>
                </button>
                <div className="text-sm">
                    <div className="font-semibold text-heading font-[sans-serif]">{userInfo?.first_name} {userInfo?.last_name}</div>
                    {/*<div className="truncate text-body">name@flowbite.com</div>*/}
                </div>
                <span 
                className="bg-blue-700 dark:border text-fg-brand-strong 
                text-xs font-medium px-1.5 py-0.5 rounded ms-auto justify-center text-white">
                    FREE
                </span>
                </div>
            </div>
            <div className='px-2 pb-2 text-sm text-body font-medium'>

                <span className='font-[sans-serif] text-sm'>Action</span>
                <div className=" flex items-center space-x-5 w-full rounded-t-lg bg-gray-300  dark:bg-slate-500 px-2 py-3">
                    <Phone size={20}/>
                    <div className=''>
                        <div className='text-heading text-left font-[sans-serif]'>Phone number</div>
                        <div className="truncate font-[sans-serif] text-xs text-left">{userInfo?.phone_number}</div>
                    </div>
                </div>
                <div className=" flex items-center space-x-5 w-full my-0.5 bg-gray-300  dark:bg-slate-500 px-2 py-3">
                    <GraduationCap size={20}/>
                    <div className=''>
                        <div className='text-heading text-left font-[sans-serif]'>Level of education</div>
                        <div className="truncate font-[sans-serif] text-xs text-left">{userInfo?.level_of_education}</div>
                    </div>
                </div>
                <button 
                onClick={()=>{setIsOpen(false)}}
                className='inline-flex space-x-5 w-full justify-start px-2 py-3 rounded-b-lg 
                dark:bg-slate-500 bg-gray-300  hover:bg-gray-400'
                >
                    <Rocket size={20} strokeWidth={2} />
                    <span className='font-[sans-serif] text-md'>Upgrade to Pro</span>
                </button>
                
                {(<button 
                onClick={handleLogOut}
                className='inline-flex space-x-5 w-full justify-start px-2 py-2 rounded mt-3
                dark:hover:bg-slate-500 hover:bg-gray-300'
                >
                    <LogOut size={20} strokeWidth={2} className='text-red-500'/>
                    <span className='text-red-500'>Log out</span>
                </button>)}
            </div>
        </div>
        )}
        </div>
    )
);
};

export default Profile;

