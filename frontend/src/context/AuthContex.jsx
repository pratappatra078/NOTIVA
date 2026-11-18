
import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // keep data on refresh function 
  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/me");

      const userData =
        response.data.data?.user ??
        response.data.data ??
        response.data.user ??
        null;

      setUser(userData);
      return userData;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  // logout function 
    const logout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      return true;
    } catch (error) {
      console.error("Logout error :", error.response?.data || error.message);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, refreshUser,logout }} 
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
