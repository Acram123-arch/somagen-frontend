import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {auth} from './utils/firebase';
import {onAuthStateChanged} from 'firebase/auth';
import {useAuthStore } from './components/state';
import './App.css'
onAuthStateChanged(auth,(user)=>{
        useAuthStore.getState().setUser(user);
    })


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
