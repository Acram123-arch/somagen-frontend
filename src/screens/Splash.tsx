import {useEffect, useState} from 'react';
import {CircleDot} from 'lucide-react';

type Prop = {
    onFinish?:()=>void,
    duration?:number,
};

export default function  SplashScreen({onFinish,duration}:Prop){
    const [isFadingOut,setIsFadingOut] = useState(false);
    useEffect(()=>{
        //wait for designated duration
        const timer = setTimeout(()=>{
            setIsFadingOut(true);

            const unmountTimer = setTimeout(()=>{
                if(onFinish) onFinish();
            },300)

            return ()=>clearTimeout(unmountTimer);
        },duration);
        return ()=>clearTimeout(timer);
    },[duration, onFinish]);

    return (
        <div
        className={`fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-[#141414] transition-opacity 
        duration-300 ${isFadingOut?'opacity-0':'opacity-100'}`}>
            <div
            className='animate-pulse transform translate-y-0 text-black dark:text-white'
            >
                <CircleDot strokeWidth={4} size={90} color={'#0467fb'}/>
            </div>
        </div>
    )
}