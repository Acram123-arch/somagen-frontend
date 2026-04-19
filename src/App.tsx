import {useState} from 'react';
import { BrowserRouter,Routes, Route } from 'react-router-dom';

import DrawerLayout from './layout/DrawerLayout';
import ChatScreen from './screens/ChatScreen';
import Chats from './screens/Chats';
import SplashScreen from './screens/Splash';
import { useChatStore } from './components/state';
import Subjects from './components/default';
 // AP NAVIGATOR/ ROUTER SETUP


export default function AppNavigator(){
    const [bootDone, setBootDone] = useState(false)
    const {subject} = useChatStore();
    if (!bootDone){
        return <SplashScreen onFinish={()=>setBootDone(true)} duration={1500}/>
    }
    if (!subject){
        return <Subjects/>
    }
    return(
        <BrowserRouter>
            <DrawerLayout>
                <Routes>
                    <Route path="/" element={<ChatScreen/>}/>
                    <Route path="/chats" element={<Chats/>}/>
                </Routes>
            </DrawerLayout>
        </BrowserRouter>
    )
}  

