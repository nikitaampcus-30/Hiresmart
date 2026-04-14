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
// };

// ============================================================
// HireSmart — Auth Context
// File: src/contexts/AuthContext.tsx
// ============================================================

// import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// // ── Types ─────────────────────────────────────────────────────

// export interface AuthUser {
//   id: string;
//   name: string;         // "Sarah Chen"
//   email: string;
//   role: "recruiter" | "candidate";
//   avatar?: string;
// }

// interface AuthContextValue {
//   user: AuthUser | null;
//   token: string | null;
//   isLoading: boolean;
//   isAuthenticated: boolean;
//   login: (email: string, password: string) => Promise<void>;
//   logout: () => void;
// }

// // ── Context ───────────────────────────────────────────────────

// const AuthContext = createContext<AuthContextValue | null>(null);

// // ── Provider ──────────────────────────────────────────────────

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser]       = useState<AuthUser | null>(null);
//   const [token, setToken]     = useState<string | null>(null);
//   const [isLoading, setLoading] = useState(true);

//   // Rehydrate from localStorage on mount
//   useEffect(() => {
//     const stored = localStorage.getItem("hs_token");
//     const storedUser = localStorage.getItem("hs_user");
//     if (stored && storedUser) {
//       setToken(stored);
//       setUser(JSON.parse(storedUser));
//     }
//     setLoading(false);
//   }, []);

//   const login = async (email: string, password: string) => {
//     const form = new URLSearchParams();
//     form.append("username", email);
//     form.append("password", password);

//     const res = await fetch("http://localhost:8000/auth/login", {
//       method: "POST",
//       headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       body: form.toString(),
//     });

//     if (!res.ok) {
//       const err = await res.json().catch(() => ({}));
//       throw new Error(err.detail || "Login failed");
//     }

//     const data = await res.json(); // { access_token, token_type }
//     const token = data.access_token;
    
//     // Fetch user profile
//     const profileRes = await fetch("http://localhost:8000/users/me", {
//       headers: { "Authorization": `Bearer ${token}` },
//     });
    
//     if (!profileRes.ok) {
//       throw new Error("Failed to fetch user profile");
//     }
    
//     const user = await profileRes.json();
//     setToken(token);
//     setUser(user);
//     localStorage.setItem("hs_token", token);
//     localStorage.setItem("hs_user", JSON.stringify(user));
//   };

//   const logout = () => {
//     setToken(null);
//     setUser(null);
//     localStorage.removeItem("hs_token");
//     localStorage.removeItem("hs_user");
//   };

//   return (
//     <AuthContext.Provider
//       value={{ user, token, isLoading, isAuthenticated: !!user, login, logout }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// // ── Hook ──────────────────────────────────────────────────────

// export function useAuth() {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
//   return ctx;
}