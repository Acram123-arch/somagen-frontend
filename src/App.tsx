import React, {useState, useEffect} from 'react';
import { BrowserRouter,Routes, Route,useNavigate, useLocation } from 'react-router-dom';
import { PenSquare, MessageSquare,Menu, XCircleIcon } from 'lucide-react';

import DrawerLayout from './layout/DrawerLayout';
import ChatScreen from './screens/ChatScreen';
 // AP NAVIGATOR/ ROUTER SETUP

export default function AppNavigator(){
    const [bootDone, setBootDone] = useState(false)

    return(
        <BrowserRouter>
            <DrawerLayout>
                <Routes>
                    <Route path="/" element={<ChatScreen/>}/>
                </Routes>
            </DrawerLayout>
        </BrowserRouter>
    )
}  

