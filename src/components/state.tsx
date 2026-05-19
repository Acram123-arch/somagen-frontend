import { create } from 'zustand';
// Import your initialized Firebase instances (You need to create this file)
import {db, auth} from '../utils/firebase'
import { 
    collection, 
    doc, 
    onSnapshot, 
    getDoc, 
    query,
    where
} from "firebase/firestore";
import { 
    signOut as firebaseSignOut, 
    signInWithPhoneNumber,  
    RecaptchaVerifier 
} from "firebase/auth";

import type {User, ConfirmationResult} from 'firebase/auth';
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
    addMessage:(newMessage:EventMessage)=>void;
    setActiveSessionId:(id:string)=>void;
}

export const useChatStore = create<ChatState>((set) => ({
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
    addMessage:(newMessage:EventMessage)=>set((state)=>({messages:[...state.messages,newMessage]})),
    setActiveSessionId:(id:string)=>set(
        {
            sessionId:id,
            messages:[],
        }
    ),

    /*fetchAllSessions: () => {
        return onSnapshot(collection(db, 'cbc_tutor_sessions'), 
            (snapshot) => {
                const sessionsData: Session[] = snapshot.docs.map(doc => ({
                    id: doc.id,
                }));
                set({ sessions: sessionsData });
            }, 
            (error) => {
                console.error('Error fetching sessions', error);
                set({ chatError: true });
            }
        );
    },*/
    fetchAllSessions: () => {
        set({ isInitialLoading: true });
        try{
            const user = auth.currentUser;
            if (!user) {
                set({isInitialLoading:false});
                return () => {}; // No user, return empty unsubscribe function
            }
            const q = query(
                collection(db, 'cbc_tutor_sessions'),
                where("uid","==",user.uid)
            );
            const unsubscribe = onSnapshot(q,
            (snapshot) => {
                const sessionsData: Session[] = snapshot.docs.map(doc => ({
                    id: doc.id,
                }));
                set({ sessions: sessionsData });
            },
            (error) => {
                console.error('Error fetching sessions', error);
                set({ chatError: true,isInitialLoading:false });
            }
        );

        return unsubscribe; 
        }finally{
            set({chatError:true, isInitialLoading: false });
        }

    },

    fetchSessionById: async (sessionId:string) => {
        try {
            set({ isInitialLoading: true });
            const docSnap = await getDoc(doc(db, "cbc_tutor_sessions", sessionId));
            if (docSnap.exists()) {
                const data = docSnap.data();
                const eventsData: FirestoreEvent[] = data?.events || [];
                
                // transform events 
                const loadMessages: EventMessage[] = eventsData.map(ev => ({
                    role: ev?.author ?? "agent",
                    text: ev?.content?.parts?.[0]?.text ?? "",
                })).filter(m => m.text.length > 0);

                set({ messages:loadMessages,chatError:false });
            }
        } catch (error) {
            console.error("Error fetching session", error);
            set({ messages: [], chatError: true });
        }
        finally{
            set({ isInitialLoading: false });
        }
    }
}));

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
    confirmCode: () => Promise<void>;
    code: string;
    loading: boolean;
    modal: boolean;
    error: string | null;
    setCode: (code: string) => void;
    setModal: (modal: boolean) => void;
    resetError: () => void;
    signInWithPhoneNumber: (phoneNumber: string, recaptchaContainerId?: string) => Promise<void>;
    isSideBarOpen:boolean;
    setIsSideBarOpen:(isOpen:boolean)=>void
}


export const useAuthStore = create<AuthState>((set, get) => ({
    modal: false,
    error: null,
    loading: false,
    code: '',
    confirm: null,
    user: null,
    initialization: true,
    isSideBarOpen:false,
    
    setUser: (user) => set({ user }),
    setCode: (code) => set({ code }),
    resetError: () => set({ error: null }),
    setModal: (modal) => set({ modal }),
    // OpenSiderBar
    setIsSideBarOpen:(isOpen:boolean)=>set({isSideBarOpen:isOpen}),

    // confirm code
    confirmCode: async () => {
        const { confirm, code } = get();
        if (!confirm) return;
        set({ loading: true, error: null });
        try {
            await confirm.confirm(code);
            set({ confirm: null, code: '', loading: false });
        } catch (error) {
            set({ error: "Invalid code", loading: false });
        }
    },

    // sign out user
    signOut: async () => {
        await firebaseSignOut(auth);
    },

    // sign in with phone number
    signInWithPhoneNumber: async (phoneNumber, recaptchaContainerId = 'recaptcha-container') => {
        set({ loading: true, error: null });
        try {
            // Web requires a RecaptchaVerifier
            const appVerifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
                size: 'invisible'
            });
            const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
            set({ confirm: confirmation, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false, modal: true });
        }
    },

    // send code (alias for signInWithPhoneNumber)
    sendCode: async (phone, recaptchaContainerId = 'recaptcha-container') => {
        get().signInWithPhoneNumber(phone, recaptchaContainerId);
    },
}));

