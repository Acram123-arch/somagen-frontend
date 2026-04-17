//import {useState} from 'react';
import { BrowserRouter,Routes, Route } from 'react-router-dom';

import DrawerLayout from './layout/DrawerLayout';
import ChatScreen from './screens/ChatScreen';
import Chats from './screens/Chats';

 // AP NAVIGATOR/ ROUTER SETUP


export default function AppNavigator(){
    //const [bootDone, setBootDone] = useState(false)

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

