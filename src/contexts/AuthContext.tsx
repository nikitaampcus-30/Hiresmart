import React, { createContext, useContext, useState, useCallback } from "react";
import { User, UserRole } from "@/types";
import { mockCandidateUser, mockRecruiterUser } from "@/data/mockData";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("hiresmart_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email: string, _password: string): Promise<boolean> => {
    await new Promise((r) => setTimeout(r, 500));
    if (email === "candidate@demo.com") {
      setUser(mockCandidateUser);
      localStorage.setItem("hiresmart_user", JSON.stringify(mockCandidateUser));
      return true;
    }
    if (email === "recruiter@demo.com") {
      setUser(mockRecruiterUser);
      localStorage.setItem("hiresmart_user", JSON.stringify(mockRecruiterUser));
      return true;
    }
    return false;
  }, []);

  const loginAs = useCallback((role: UserRole) => {
    const u = role === "candidate" ? mockCandidateUser : mockRecruiterUser;
    setUser(u);
    localStorage.setItem("hiresmart_user", JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("hiresmart_user");
  }, []);

  const register = useCallback(async (name: string, email: string, _password: string, role: UserRole): Promise<boolean> => {
    await new Promise((r) => setTimeout(r, 500));
    const newUser: User = {
      id: `u_${Date.now()}`,
      name,
      email,
      role,
      created_at: new Date().toISOString(),
    };
    setUser(newUser);
    localStorage.setItem("hiresmart_user", JSON.stringify(newUser));
    return true;
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, loginAs, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
