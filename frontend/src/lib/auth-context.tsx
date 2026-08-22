"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { ApiClient } from "./api";
import { UserProfile } from "./types";

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  loginDemo: () => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  loginDemo: async () => {},
  logout: () => {},
  updateUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>("dev-token");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = ApiClient.getToken();
        setToken(storedToken);
        const profile = await ApiClient.getProfile();
        setUser(profile);
      } catch (err) {
        console.warn("Could not fetch user profile:", err);
        // Fallback default demo user
        setUser({
          id: "00000000-0000-0000-0000-000000000001",
          full_name: "Demo Traveler",
          email: "demo@globetrotter.com",
          city: "San Francisco",
          country: "United States",
          avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const loginDemo = async () => {
    setIsLoading(true);
    ApiClient.setToken("dev-token");
    setToken("dev-token");
    try {
      const profile = await ApiClient.getProfile();
      setUser(profile);
    } catch {
      setUser({
        id: "00000000-0000-0000-0000-000000000001",
        full_name: "Demo Traveler",
        email: "demo@globetrotter.com",
        city: "San Francisco",
        country: "United States",
        avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    ApiClient.setToken("");
    setToken(null);
    setUser(null);
  };

  const updateUser = async (data: Partial<UserProfile>) => {
    try {
      const updated = await ApiClient.updateProfile(data);
      setUser(updated);
    } catch (e) {
      if (user) {
        setUser({ ...user, ...data });
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, loginDemo, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
