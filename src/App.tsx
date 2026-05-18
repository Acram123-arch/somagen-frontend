import {useState} from 'react';
import { BrowserRouter,Routes, Route } from 'react-router-dom';

import DrawerLayout from './layout/DrawerLayout';
import ChatScreen from './screens/ChatScreen';
import Chats from './screens/Chats';
import SplashScreen from './screens/Splash';
import { useChatStore } from './components/state';
import Subjects from './components/default';
import UserProfile from './screens/UserProfile';
 // AP NAVIGATOR/ ROUTER SETUP


export default function AppNavigator(){
    
    const {subject,} = useChatStore();
    const [bootDone, setBootDone] = useState(false)

    if (!bootDone){
        return <SplashScreen onFinish={()=>setBootDone(true)} duration={1500}/>
    }
    if (!subject){
        return <Subjects/>
    }
    return(
        <div className='m-0 p-0 min-h-screen w-full overflow-hidden'>
            <BrowserRouter>
            <DrawerLayout>
                <Routes>
                    <Route path="/" element={<ChatScreen/>}/>
                    <Route path="/chats" element={<Chats/>}/>
                    <Route path="/user" element={<UserProfile/>}/>
                </Routes>
            </DrawerLayout>
        </BrowserRouter>

        </div>
        
    )
}  

