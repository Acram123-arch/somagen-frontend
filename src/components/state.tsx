import { create } from 'zustand';
// Import your initialized Firebase instances (You need to create this file)
import {db, auth} from '../utils/firebase'
import { 
  collection, 
  doc, 
  onSnapshot, 
  getDoc 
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
// SESSION STORE
// .......................................

interface SessionStore {
    messages: EventMessage[];
    unsubscribe: null | (() => void);
    subscribeToSession: (sessionId: string) => void;
    clearMessages: () => void;
}

export const useSessionStore = create<SessionStore>((set, get) => ({
    messages: [],
    unsubscribe: null,

    subscribeToSession: (sessionId) => {
        // unsubscribe previous listener
        const prev = get().unsubscribe;
        if (prev) prev();

        // Web SDK modular syntax
        const unsub = onSnapshot(doc(db, "cbc_tutor_sessions", sessionId), (docSnap) => {
            try {
                if (!docSnap.exists()) {
                    set({ messages: [] });
                    return;
                }

                const data = docSnap.data();
                const events: FirestoreEvent[] = data?.events || [];

                // transform events 
                const messages: EventMessage[] = events.map((ev: any) => {
                    const parts = ev?.content?.parts || [];
                    const text = parts.filter((p: any) => p && typeof p.text === 'string').map((p: any) => p.text).join("\n");
                    return {
                        role: ev?.author ?? "agent",
                        text: text.trim(),
                    };
                }).filter(m => m.text.trim().length > 0);

                set({ messages });
            } catch (error) {
                console.error("Error Message", error);
                set({ messages: [] });
            }
        });
        
        set({ unsubscribe: unsub });
    },
    clearMessages: () => set({ messages: [] }),
}));

// .......................................
// CHAT STORE
// .......................................

interface ChatState {
    subject: string;
    messages: EventMessage[];
    sessions?: Session[];
    sessionId: string;
    chatError: boolean;

    reset: () => void;
    fetchSessionById: (sessionId: string) => Promise<void>;
    fetchAllSessions: () => void;
    setMessages: (list: EventMessage[]) => void;
    setSessionId: (id: string) => void;
    setSubject: (sub: string) => void;
    setChatError: (err: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
    subject: '',
    messages: [],
    sessions: [],
    sessionId: '',
    chatError: false,

    setChatError: (error: boolean) => set({ chatError: error }),
    reset: () => set({ subject: "", messages: [] }),
    setSubject: (name: string) => set({ subject: name }),
    setSessionId: (id: string) => set({ sessionId: id }),
    setMessages: (lis: EventMessage[]) => set({ messages: lis }),

    fetchAllSessions: () => {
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
    },

    fetchSessionById: async (sessionId) => {
        try {
            const docSnap = await getDoc(doc(db, "cbc_tutor_sessions", sessionId));
            if (docSnap.exists()) {
                const data = docSnap.data();
                const eventsData: FirestoreEvent[] = data?.events || [];
                
                // transform events 
                const messages: EventMessage[] = eventsData.map(ev => ({
                    role: ev?.author ?? "agent",
                    text: ev?.content?.parts?.[0]?.text ?? "",
                })).filter(m => m.text.length > 0);

                set({ messages });
            }
        } catch (error) {
            console.error("Error Message", error);
            set({ messages: [], chatError: true });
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

