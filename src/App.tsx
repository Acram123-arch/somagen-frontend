import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import DrawerLayout from './layout/DrawerLayout';
import ChatScreen from './screens/ChatScreen';
import Chats from './screens/Chats';
import Library from './screens/Library';
import BookReader from './screens/BookReader';
import SplashScreen from './screens/Splash';
import { useChatStore } from './components/state';
import Subjects from './components/default';
import UserProfile from './screens/UserProfile';
import PaymentScreen from './screens/subscriptions/SubscriptionPlan';
import PaymentPage from './screens/subscriptions/PaymentScreen';
import PaymentCallback from './components/PaymentCallback';
import { TermsOfUse, PrivacyNotice } from './screens/pages/LegalPages';
import UpdateBanner from './components/UpdateBanner';

export default function AppNavigator() {
    const { subject } = useChatStore();
    const [bootDone, setBootDone] = useState(false);

    return (
        <div className='m-0 p-0 min-h-screen w-full overflow-hidden'>
            <BrowserRouter>
                {!bootDone ? (
                    <SplashScreen onFinish={() => setBootDone(true)} duration={1500} />
                ) : !subject ? (
                    // Pinned to the viewport so global CSS (#root padding, body flex, etc.)
                    // can't offset the scroll container and push its bottom off-screen.
                    <div className="fixed inset-0">
                        <Subjects />
                    </div>
                ) : (
                    <Routes>
                        <Route path="/subscription" element={<PaymentScreen />} />
                        <Route path="/subscription/payment" element={<PaymentPage />} />
                        <Route path="/subscription/payment/result" element={<PaymentCallback />} />
                        <Route element={<DrawerLayout />}>
                            <Route path="/" element={<ChatScreen />} />
                            <Route path="/chats" element={<Chats />} />
                            <Route path="/library" element={<Library />} />
                            <Route path="/library/:bookId" element={<BookReader />} />
                            <Route path="/user" element={<UserProfile />} />
                        </Route>
                        <Route path="/terms" element={<TermsOfUse />} />
                        <Route path="/privacy" element={<PrivacyNotice />} />
                    </Routes>
                )}

                {bootDone && <UpdateBanner />}
            </BrowserRouter>
        </div>
    );
}
