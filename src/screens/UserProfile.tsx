import { GraduationCap, LogOut, Phone, Rocket } from 'lucide-react';
import { useAuthStore } from '../components/state';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import  {useEffect,  useState}  from  'react';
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

const UserProfile = () => {
    const navigate = useNavigate();
    const {signOut} = useAuthStore();
    const  [userInfo, setUserInfo]  =  useState<UserData|null>(null);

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
            alert("Logged out successfully");
        }catch(error){
            console.error("Error logging out:", error);
            alert("Error logging out. Please try again.");
        }
    }
    return (
        
            <div
            className=" bg-white
            dark:bg-slate-700 dark:border-default-medium pt-15
            h-full w-full block md:hidden"
            >
            <button 
            onClick={()=>navigate(-1)}
            className="absolute top-12 left-3 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 
            transition-colors"
            >
            <ArrowLeft size={24} className="text-gray-600 dark:text-gray-300 " />
        </button>    
            <div className="p-2">
                <div className="flex flex-col items-center px-2.5 p-2 space-y-3 text-sm">
                    <button className='font-[sans-serif] w-[80px] h-[80px] rounded-full bg-blue-900 justify-center items-center'>
                        <span className='font-medium text-white leading-none text-3xl'>{userInfo?.first_name[0]}{userInfo?.last_name[0]}</span>
                    </button>
                    <div className="text-sm">
                        <div className="font-semibold text-heading font-[sans-serif] text-lg">{userInfo?.first_name} {userInfo?.last_name}</div>
                    </div>
                    <span 
                    className="bg-blue-700 dark:border text-fg-brand-strong 
                    text-xs font-medium px-1.5 py-0.5 rounded text-white">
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
                className='inline-flex space-x-5 w-full justify-start px-2 py-3 rounded-b-lg 
                dark:bg-slate-500 bg-gray-300  hover:bg-gray-400'
                >
                    <Rocket size={20} strokeWidth={2} />
                    <span className='font-[sans-serif] text-md'>Upgrade to Pro</span>
                </button>
                
                <button 
                onClick={handleLogOut}
                className='inline-flex space-x-5 w-full justify-start px-2 py-2 rounded mt-3
                dark:hover:bg-slate-500 hover:bg-gray-300'
                >
                    <LogOut size={20} strokeWidth={2} className='text-red-500'/>
                    <span className='text-red-500'>Log out</span>
                </button>
            </div>
        </div>
    );
};

export default UserProfile;
