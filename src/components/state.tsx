import { create } from 'zustand';
// Import your initialized Firebase instances (You need to create this file)
import {db, auth} from '../utils/firebase'
import { 
    collection, 
    doc, 
    onSnapshot, 
    getDoc, 
    query,
    where,
    getDocs
} from "firebase/firestore";
import { 
    signOut as firebaseSignOut, 
    signInWithPhoneNumber,  
    RecaptchaVerifier, 
    onAuthStateChanged
} from "firebase/auth";

import type {User, ConfirmationResult} from 'firebase/auth';

export type UserData = {
    first_name:string;
    last_name:string;
    level_of_education:string;
    phone_number:string;
    uid:string;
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
                where("user_id","==",user.uid)
            );
            const unsubscribe = onSnapshot(q,
            (snapshot) => {
                const sessionsData: Session[] = snapshot.docs.map(doc => (
                    console.log(doc.id),
                    {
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
        }catch(error){
            console.error(error)
            set({chatError:true, isInitialLoading: false });
            return () => {};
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
    setIsSideBarOpen:(isOpen:boolean)=>void;
    userInfo:UserData|null;
    userError:boolean;
    fetchUser:()=>(()=>void);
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
    userInfo:null,
    userError:false,
    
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
        get().signInWithPhoneNumber(phone, recaptchaContainerId);
    },
}));

// TOPICS STORE
interface Topic{
    value:string;
    label:string;
};

interface TopicStore{
    topics:Topic[];
    loadingTopics:boolean;

    setTopics:(topics:Topic[])=>void;
    setLoadingTopics:(loading:boolean)=>void;
    fetchTopics:(subject:string,level:string)=>Promise<void>;
};


export const useTopicStore = create<TopicStore>((set)=>(
    {
        topics:[],
        loadingTopics:false,

        setTopics:(topics)=>set({topics}),
        setLoadingTopics:(loadingTopics)=>set({loadingTopics}),

        fetchTopics:async (subject, level:string) =>{
            try{
                set({loadingTopics:true});
                const subjectsRef = collection(db, "subjects");

                const q = query(
                    subjectsRef,
                    where("name","==",subject),
                    where("level","==",level.trim()),
                )
                const snapShot = await getDocs(q);
                if (snapShot.empty){
                    set({topics:[]});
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
                set({topics:[]})
            }finally{
                set({loadingTopics:false})
            }
        }
    }
));