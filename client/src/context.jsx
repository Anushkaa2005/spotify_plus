import React,{createContext,useContext,useEffect,useState}from"react";import api from"./api";
const C=createContext(null);
export function AuthProvider({children}){const[user,setUser]=useState(null),[loading,setLoading]=useState(true);
useEffect(()=>{if(localStorage.getItem("sp_token"))api.get("/auth/me").then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem("sp_token")).finally(()=>setLoading(false));else setLoading(false)},[]);
const login=async(data)=>{const r=await api.post("/auth/login",data);localStorage.setItem("sp_token",r.data.token);setUser(r.data.user)};
const register=async(data)=>{const r=await api.post("/auth/register",data);localStorage.setItem("sp_token",r.data.token);setUser(r.data.user)};
const logout=()=>{localStorage.removeItem("sp_token");setUser(null)};
return <C.Provider value={{user,loading,login,register,logout,setUser}}>{children}</C.Provider>}
export const useAuth=()=>useContext(C);