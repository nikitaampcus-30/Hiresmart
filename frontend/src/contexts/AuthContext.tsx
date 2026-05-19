import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { authApi } from "@/services/api";
import { User, UserRole } from "@/types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("hiresmart_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("hiresmart_user");
      }
    }
  }, []);

  const persistUser = useCallback((user: User) => {
    setUser(user);
    localStorage.setItem("hiresmart_user", JSON.stringify(user));
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User | null> => {
    await authApi.login(email, password);
    const currentUser = await authApi.me();
    persistUser(currentUser);
    return currentUser;
  }, [persistUser]);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    localStorage.removeItem("hiresmart_user");
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, role: UserRole): Promise<User | null> => {
    await authApi.register(name, email, password, role);
    const currentUser = await authApi.me();
    persistUser(currentUser);
    return currentUser;
  }, [persistUser]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

