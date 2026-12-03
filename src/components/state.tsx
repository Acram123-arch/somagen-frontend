import { create } from 'zustand';
// Import your initialized Firebase instances (You need to create this file)
import {db, auth} from '../utils/firebase'
import {persist} from 'zustand/middleware';
import { 
    collection, 
    doc, 
    onSnapshot, 
    getDoc, 
    query,
    where,
    orderBy,
    getDocs,
} from "firebase/firestore";
import { 
    signOut as firebaseSignOut, 
    signInWithPhoneNumber,  
    RecaptchaVerifier, 
    onAuthStateChanged,
    signInWithEmailAndPassword
} from "firebase/auth";

import type {User, ConfirmationResult} from 'firebase/auth';

export type UserData = {
    first_name:string;
    last_name:string;
    level_of_education:string;
    phone_number:string;
    uid:string;
    subscription_status:string;
    paid_until:any;
    role:string;
}
// .......................................
// INTERFACES
// .......................................

interface EventMessage {
    role: string;
    text: string;
}

interface FirestoreEvent {
    author: string;
    content?: {
        parts?: { text?: string }[];
        role: string;
    };
    invocation_id: string;
}

interface Session {
    id: string;
    title?: string;
    created_at?: any; // Use appropriate type for timestamp
}

// .......................................
// CHAT STORE
// .......................................

interface ChatState {
    subject: string;
    messages: EventMessage[];
    sessions: Session[];
    sessionId: string;
    chatError: boolean;
    isInitialLoading: boolean;

    reset: () => void;
    fetchSessionById: (sessionId: string) => Promise<void>;
    fetchAllSessions: () => () => void;
    setMessages: (list: EventMessage[]) => void;
    setSessionId: (id: string) => void;
    setSubject: (sub: string) => void;
    setChatError: (err: boolean) => void;
    addMessage: (newMessage: EventMessage) => void;
    setActiveSessionId: (id: string) => void;
}

export const useChatStore = create<ChatState>()(
    persist(
        (set) => ({
            subject: '',
            messages: [],
            sessions: [],
            sessionId: '',
            chatError: false,
            isInitialLoading: false,

            setChatError: (error: boolean) => set({ chatError: error }),
            reset: () => set({ messages: [] }),
            setSubject: (name: string) => set({ subject: name }),
            setSessionId: (id: string) => set({ sessionId: id }),
            setMessages: (lis: EventMessage[]) => set({ messages: lis }),
            addMessage: (newMessage: EventMessage) => set((state) => ({ messages: [...state.messages, newMessage] })),

            setActiveSessionId: (id: string) => set({
                sessionId: id,
                messages: [],
            }),

            fetchAllSessions: () => {
                set({ isInitialLoading: true });
                try {
                    const user = auth.currentUser;
                    if (!user) {
                        set({ isInitialLoading: false });
                        return () => {}; // No user, return empty unsubscribe function
                    }

                    // UPDATED: Query the new chat_sessions collection
                    const q = query(
                        collection(db, 'chat_sessions'),
                        where("uid", "==", user.uid),
                        orderBy("created_at", "desc") // Sort newest chats first
                    );

                    const unsubscribe = onSnapshot(q,
                        (snapshot) => {
                            // Extract id, title, and timestamp
                            const sessionsData: Session[] = snapshot.docs.map(doc => ({
                                id: doc.id,
                                title: doc.data().title || "New Conversation",
                                created_at: doc.data().created_at
                            }));

                            set({ sessions: sessionsData, isInitialLoading: false, chatError: false });
                        },
                        (error) => {
                            console.error('Error fetching sessions', error);
                            set({ chatError: true, isInitialLoading: false });
                        }
                    );

                    return unsubscribe; 
                } catch (error) {
                    console.error(error);
                    set({ chatError: true, isInitialLoading: false });
                    return () => {};
                }
            },

            fetchSessionById: async (sessionId: string) => {
                try {
                    set({ isInitialLoading: true });
                    // Keep this pointing to your ADK's actual session collection to fetch the raw messages
                    const docSnap = await getDoc(doc(db, "cbc_tutor_sessions", sessionId));

                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        const eventsData: FirestoreEvent[] = data?.events || [];

                        // transform events 
                        const loadMessages: EventMessage[] = eventsData.map(ev => ({
                            role: ev?.author ?? "agent",
                            text: ev?.content?.parts?.[0]?.text ?? "",
                        })).filter(m => m.text.length > 0);

                        set({ messages: loadMessages, chatError: false });
                    } else {
                        // Handle case where document doesn't exist
                        set({ messages: [], chatError: false });
                    }
                } catch (error) {
                    console.error("Error fetching session", error);
                    set({ messages: [], chatError: true });
                } finally {
                    set({ isInitialLoading: false });
                }
            }
        }),
        {
            name: 'chat-storage', 
            partialize: (state) => ({ 
                subject: state.subject, 
                sessionId: state.sessionId 
            }),
        }
    )
);

// ........................................................
// PHONE -> EMAIL HELPERS
// ........................................................
// Firebase email/password login needs an email, so each phone number maps to a
// synthetic one. This MUST match phone_to_email() on the backend signup:
// digits only (no "+"), then "@" + your domain.
const AUTH_EMAIL_DOMAIN = import.meta.env.VITE_AUTH_EMAIL_DOMAIN as string | undefined;

/** "0787361011", "787361011", "+256787361011" -> "+256787361011". Null if too short. */
export const toUgandaE164 = (input: string): string | null => {
    const digits = input.replace(/\D/g, '');
    if (digits.length < 9) return null;
    return `+256${digits.slice(-9)}`;
};

const phoneToAuthEmail = (e164: string): string =>
    `${e164.replace(/\D/g, '')}@${AUTH_EMAIL_DOMAIN}`;

// ........................................................
// AUTH STORE
// ........................................................

interface AuthState {
    user: User | null; // Swapped to Web User type
    initialization: boolean;
    setUser: (user: User | null) => void;
    signOut: () => Promise<void>;
    sendCode: (phone: string, recaptchaContainerId?: string) => Promise<void>;
    confirm: ConfirmationResult | null;
    clearConfirm: () => void;
    confirmCode: () => Promise<boolean>;
    code: string;
    loading: boolean;
    modal: boolean;
    error: string | null;
    resendTimeout: number | null;
    setCode: (code: string) => void;
    setModal: (modal: boolean) => void;
    resetError: () => void;
    // PRIMARY: phone number + password (phone is converted to an email)
    signInWithPassword: (phoneE164: string, password: string) => Promise<boolean>;
    // SECONDARY: SMS code
    SignInWithPhoneNumber: (phoneNumber: string, recaptchaContainerId?: string) => Promise<boolean>;
    isSideBarOpen: boolean;
    setIsSideBarOpen: (isOpen: boolean) => void;
    userInfo: UserData | null;
    userError: boolean;
    fetchUser: () => (() => void);
}


export const useAuthStore = create<AuthState>()(
    persist(
    (set, get) => ({
    modal: false,
    error: null,
    loading: false,
    code: '',
    confirm: null,
    user: null,
    initialization: true,
    isSideBarOpen: false,
    userInfo: null,
    userError: false,
    resendTimeout: null as number | null,

    setUser: (user) => set({ user }),
    setCode: (code) => set({ code }),
    resetError: () => set({ error: null }),
    setModal: (modal) => set({ modal }),
    clearConfirm: () => set({ confirm: null, code: '', error: null }),
    // OpenSiderBar
    setIsSideBarOpen: (isOpen: boolean) => set({ isSideBarOpen: isOpen }),

    // confirm code
    confirmCode: async () => {
        const { confirm, code } = get();
        if (!confirm) {
            set({error:"Session expired. Please request a new code."});
            return false;
        };
        set({ loading: true, error: null });
        try {
            await confirm.confirm(code);
            if ((window as any).recaptchaVerifier){
                try{
                    (window as any).recaptchaVerifier.clear();
                    (window as any).recaptchaVerifier = null;
                } catch (_){}
            }
            set({ confirm: null, code: '', loading: false });
            return true;
        } catch (error:any) {
            let humanMessage = 'Invalid code. Please try again.';

            if (error.code === 'auth/invalid-verification-code'){
                humanMessage = 'The code you entered is incorrect. Please check and try again.';
                set({error:humanMessage});
            } else if (error.code === 'auth/code-expired'){
                humanMessage = "This validation code has expired. Please click 'Send Code' to get a new one.";
                set({error:humanMessage});
            }
            set({ error: humanMessage, loading: false });
            return false;
        }
    },

    // sign out user
    signOut: async () => {
        set({loading:true,error:null})
        try{
            await firebaseSignOut(auth);
            set({confirm:null, code:'', loading:false});
        } catch (error:any){
            set({error:error.message, loading:false});
        }
    },

    // sign in with phone number
    SignInWithPhoneNumber: async (phoneNumber, recaptchaContainerId = 'recaptcha-container') => {
        set({ loading: true, error: null });
        try {
            if ((window as any).recaptchaVerifier){
                try{
                    (window as any).recaptchaVerifier.clear();
                } catch (_) {/* bypass if element doesn't exist anymore */}
            }
            // Initialize the verifier
            const appVerifier = new RecaptchaVerifier(recaptchaContainerId, {
                size: 'invisible'
            },auth);
            // Cache it globally so it is safely on next invocation or execution cycle
            (window as any).recaptchaVerifier = appVerifier;
            const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
            set({ confirm: confirmation, loading: false, resendTimeout:Date.now()+120000 });
            return true;
        } catch (error: any) {
            let humanMessage = "Failed to send code. Please try again.";
            set({error:humanMessage});
            if (error.code === "auth/invalid-phone-number"){
                humanMessage = "Please enter a valid phone number.";
                set({error:humanMessage});
            } else if (error.code==="auth/quota-exceeded"){
                humanMessage = "SMS limit exceeded for today. Please try again later.";
                set({error:humanMessage});
            } else if (error.code === "auth/too-many-requests"){
                humanMessage = "Too many requests. This device is temporarily blocked.";
                set({error:humanMessage});   
            } else if(error.code === "auth/billing-not-enabled") {
                humanMessage = "SMS service is temporarily unavailable. Please contact support.";
                console.error("CRITICAL: You need to upgrade your Firebase plan and enable billing to use phone authentication. Visit the Firebase console to resolve this issue.");
                set({error:humanMessage});
            } else if (error.message){
                humanMessage = error.message;
                set({error:humanMessage});
            } else if (error.code === 'auth/network-request-failed'){
                humanMessage = "Check your internet connection and try again.";
                set({error:humanMessage});
            }
            set({ error: humanMessage, loading: false, modal: true });
            return false;
        }
    },
    fetchUser:()=>{
        set({loading:true,userError:false});
        const unsubscribe = onAuthStateChanged(auth, async(user)=>{
            if (!user){
                set({userInfo:null,loading:false});
                return;
            }
            try{
                const docRef = doc(db,"users",user.uid)
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()){
                    set({
                        userInfo:docSnap.data() as UserData,
                        loading:false
                    });
                } else {
                    console.log("No such document")
                    set({loading:false})
                }
            } catch (error){
                console.error("Error fetching user data:",error);
                set({
                    userError:true,
                    loading:false
                })
            }
        });
        return unsubscribe;

    },

    // send code (alias for signInWithPhoneNumber)
    sendCode: async (phone, recaptchaContainerId = 'recaptcha-container') => {
        get().SignInWithPhoneNumber(phone, recaptchaContainerId);
    },
    // ---------------------------------------------------------------
    // PRIMARY: sign in with phone number + password (handled fully on the frontend)
    // ---------------------------------------------------------------
    signInWithPassword: async (phoneE164, password) => {
        if (!AUTH_EMAIL_DOMAIN) {
            set({ error: "Login is not configured. Please contact support." });
            console.error("VITE_AUTH_EMAIL_DOMAIN is not set");
            return false;
        }

        set({ loading: true, error: null });
        try {
            const credential = await signInWithEmailAndPassword(
                auth,
                phoneToAuthEmail(phoneE164),
                password
            );
            set({ user: credential.user, loading: false });
            return true;
        } catch (error: any) {
            let humanMessage = "Could not sign in. Please try again.";

            switch (error?.code) {
                // Firebase returns invalid-credential for both "no such user" and
                // "wrong password" when email enumeration protection is on.
                case 'auth/invalid-credential':
                case 'auth/wrong-password':
                case 'auth/user-not-found':
                case 'auth/invalid-email':
                    humanMessage = "Incorrect phone number or password.";
                    break;
                case 'auth/too-many-requests':
                    humanMessage = "Too many attempts. Please wait a few minutes or log in with an SMS code.";
                    break;
                case 'auth/user-disabled':
                    humanMessage = "This account has been disabled. Please contact support.";
                    break;
                case 'auth/network-request-failed':
                    humanMessage = "Check your internet connection and try again.";
                    break;
            }
            set({ error: humanMessage, loading: false });
            return false;
        }
    },

}),{
    name:'auth-storage',
    partialize:(state)=>({userInfo:state.userInfo}),
}
));

// TOPICS STORE
interface Topic{
    value:string;
    label:string;
};

interface TopicStore{
    topics:Topic[];
    loadingTopics:boolean;
    // Levels the subject exists at when nothing matched the user's level, e.g. ["A level"]
    otherLevels:string[];

    setTopics:(topics:Topic[])=>void;
    setLoadingTopics:(loading:boolean)=>void;
    fetchTopics:(subject:string,level:string)=>Promise<void>;
};


export const useTopicStore = create<TopicStore>((set)=>(
    {
        topics:[],
        loadingTopics:false,
        otherLevels:[],

        setTopics:(topics)=>set({topics}),
        setLoadingTopics:(loadingTopics)=>set({loadingTopics}),

        fetchTopics:async (subject, level:string) =>{
            try{
                // Clear old results so the previous subject's topics never show for this one
                set({loadingTopics:true, topics:[], otherLevels:[]});
                const subjectsRef = collection(db, "subjects");

                const q = query(
                    subjectsRef,
                    where("name","==",subject),
                    where("level","==",level.trim()),
                )
                const snapShot = await getDocs(q);
                if (snapShot.empty){
                    // Nothing at the user's level: does the subject exist at another level?
                    const anyLevel = await getDocs(query(subjectsRef, where("name","==",subject)));
                    const levels = anyLevel.docs
                        .map((d)=>String(d.data().level ?? "").trim())
                        .filter(Boolean);
                    set({topics:[], otherLevels:levels});
                    return;
                }
                const subjectDoc = snapShot.docs[0];

                const topicsRef = collection(subjectDoc.ref, "topics");
                const topicsSnapshot = await getDocs(topicsRef);
                const topics = topicsSnapshot.docs.map((doc)=>({
                    value:doc.id,
                    label:doc.id.replace(/_/g," ").replace(/\b\w/g,(l)=>l.toUpperCase()),
                }));
                set({topics})
            }catch (error) {
                console.error("fetchTopics error:",error)
                set({topics:[], otherLevels:[]})
            }finally{
                set({loadingTopics:false})
            }
        }
    }
));




// PAYMENT STORE
interface Payment {
    amount: number;
    frequency: string;
    frequencyDetail: string;
    duration: number;
    paymentMethod: string;
    phoneNumber: string;

    setPaymentMethod: (method: string) => void;
    setAmount: (amount: number) => void;
    setFrequency: (frequency: string) => void;
    setFrequencyDetail: (frequencyDetail: string) => void;
    setDuration: (duration: number) => void;
    setPhoneNumber: (phoneNumber: string) => void;
}

export const paymentStore = create<Payment>()(
    persist(
        (set) => ({
            amount: 0,
            frequency: 'WEEKLY',
            frequencyDetail: '7 Days',
            duration: 7,
            paymentMethod: 'MTN Mobile Money',
            phoneNumber: '',

            setAmount: (amount) => set({ amount }),
            setFrequency: (frequency) => set({ frequency }),
            setFrequencyDetail: (frequencyDetail) => set({ frequencyDetail }),
            setDuration: (duration) => set({ duration }),
            setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
            setPhoneNumber: (phoneNumber) => set({ phoneNumber }),
        }),
        {
            name: 'payment-storage', // The key used in localStorage
            partialize: (state) => {
                // Destructure the state to exclude the fields you don't want to persist
                const { phoneNumber, paymentMethod, ...rest } = state;
                return rest;
            },
        }
    )
);
