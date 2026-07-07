import {useState} from 'react';
import { BrowserRouter,Routes, Route } from 'react-router-dom';

import DrawerLayout from './layout/DrawerLayout';
import ChatScreen from './screens/ChatScreen';
import Chats from './screens/Chats';
import SplashScreen from './screens/Splash';
import { useChatStore } from './components/state';
import Subjects from './components/default';
import UserProfile from './screens/UserProfile';
import PaymentScreen from './screens/subscriptions/SubscriptionPlan';
import PaymentFailed from './screens/subscriptions/failure';
import PaymentPage from './screens/subscriptions/PaymentScreen';
import PaymentSuccessful from './screens/subscriptions/success';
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
            <Routes>
                <Route path="/subscription" element={<PaymentScreen/>}/>
                <Route path="/subscription/payment" element={<PaymentPage/>}/>
                <Route path='/subscription/payment/confirmation' element={<PaymentSuccessful/>}/>
                <Route element={<DrawerLayout/>}>
                    <Route path="/" element={<ChatScreen/>}/>
                    <Route path="/chats" element={<Chats/>}/>
                    <Route path="/user" element={<UserProfile/>}/>
                </Route>
            </Routes>
        </BrowserRouter>

        </div>
        
    )
}  

