"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { APIWrapper } from "../services/be/api";

interface AuthContextData {
  steamId: bigint | null;
  isAuth: boolean;
  isLoading: boolean;
  logout: () => Promise<void>;
  verifyAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({
  steamId: null,
  isAuth: false,
  isLoading: true,
  logout: async () => {},
  verifyAuth: async () => {},
});

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [steamId, setSteamId] = useState<bigint | null>(null);
  const [isAuth, setIsAuth] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const verifyAuth = async () => {
    setIsLoading(true);
    try {
      const response = await APIWrapper.verifyTokens();

      if (response?.user) {
        setSteamId(BigInt(response.user.steamId));
        setIsAuth(true);
      } else {
        clearAuthState();
      }
    } catch (error) {
      clearAuthState();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await APIWrapper.logout();
    clearAuthState();
  };

  const clearAuthState = () => {
    setSteamId(null);
    setIsAuth(false);
  };

  useEffect(() => {
    verifyAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        steamId,
        isAuth,
        isLoading,
        logout,
        verifyAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    console.error("useAuth must be used within an AuthProvider");
  }
  return context;
}
