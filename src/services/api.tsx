import axios from "axios";
import {auth} from '../utils/firebase';


const api = axios.create({
    baseURL:import.meta.env.VITE_API_URL
});

api.interceptors.request.use(
    async (config) =>{
        const user = auth.currentUser;

        if(user){
            const token = await user.getIdToken(true);
            if (config.headers){
            config.headers.Authorization = `Bearer ${token}`;
            config.headers['ngrok-skip-browser-warning'] = '69420';
        };
        }
        return config;
    },
    (error)=>{
        return Promise.reject(error);
    }
);

export default api