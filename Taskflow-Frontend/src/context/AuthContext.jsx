import { createContext, useCallback, useContext, useEffect, useState } from "react";
import client, { setUnauthorizedHandler } from "../api/client";
const cntx=createContext(null);
export const useAuth=()=> useContext(cntx);

export function AuthProvider({children}){
    const [user,setUser]=useState(()=> JSON.parse(localStorage.getItem('tf-token')||'null'));
    const [loading, setLoading] = useState(() => !!localStorage.getItem('tf_token')); 
    
    const clearSession = useCallback(() => {
    localStorage.removeItem('tf_token');
    localStorage.removeItem('tf_user');
    setUser(null);
    }, []);
    useEffect(() => { setUnauthorizedHandler(clearSession); }, [clearSession]);

    useEffect(() => {
    if (!localStorage.getItem('tf_token')) return;
    client.get('/auth/me')
      .then(({ user: fresh }) => { localStorage.setItem('tf_user', JSON.stringify(fresh)); setUser(fresh); })
      .catch(() => {})                 
      .finally(() => setLoading(false));
    }, []);

    const saveSession=(s)=>{
        localStorage.setItem('tf_token',s.token);
        localStorage.setItem('tf_user',JSON.stringify(s.user));
        setUser(s.user);
    }
    const login=async(email,password)=> saveSession(await client.post('/auth/login',{email,password}));
    const register=async(form)=> saveSession(await client.post('/auth/register',form));
     const updateProfile = (updatedUser) => {
    const newUser = { ...user, ...updatedUser };

    localStorage.setItem("tf_user", JSON.stringify(newUser));
    setUser(newUser);
  };

    const logout=()=>{client.post('/auth/logout').catch(()=>{}); clearSession();};
    return <cntx.Provider value={{user,loading,login, register,logout,updateProfile}}>{children}</cntx.Provider>;
}