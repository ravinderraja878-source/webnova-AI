"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface UserOrg {
  id: string;
  name: string;
  slug: string;
  role: string;
  creditsBalance: number;
  subscriptionPlan: string;
}

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  organizations: UserOrg[];
}

interface AppContextType {
  token: string | null;
  user: UserProfile | null;
  activeOrg: UserOrg | null;
  loading: boolean;
  login: (token: string, userDetails: any, org: UserOrg) => void;
  logout: () => void;
  apiFetch: (path: string, options?: RequestInit) => Promise<any>;
  refreshUser: () => Promise<void>;
  setActiveOrgById: (orgId: string) => void;
  toast: (msg: string, type?: "success" | "error" | "info") => void;
  toastMsg: { text: string; type: "success" | "error" | "info" } | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeOrg, setActiveOrg] = useState<UserOrg | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const router = useRouter();

  const toast = (text: string, type: "success" | "error" | "info" = "info") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("webnova_token");
    if (savedToken) {
      setToken(savedToken);
      fetchProfile(savedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (authToken: string) => {
    try {
      const res = await fetch("http://localhost:8080/api/users/me", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const profileData = await res.json();
        setUser(profileData);
        // Set first org as active
        if (profileData.organizations && profileData.organizations.length > 0) {
          const savedOrgId = localStorage.getItem("webnova_org_id");
          const matchedOrg = profileData.organizations.find((o: any) => o.id === savedOrgId);
          setActiveOrg(matchedOrg || profileData.organizations[0]);
        }
      } else {
        logout();
      }
    } catch (e) {
      toast("Backend connection failed! Is Spring Boot API running?", "error");
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (token) await fetchProfile(token);
  };

  const login = (authToken: string, userDetails: any, org: UserOrg) => {
    localStorage.setItem("webnova_token", authToken);
    localStorage.setItem("webnova_org_id", org.id);
    setToken(authToken);
    setActiveOrg(org);
    setUser(userDetails);
    toast("Welcome back to Webnova AI!", "success");
    router.push("/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("webnova_token");
    localStorage.removeItem("webnova_org_id");
    setToken(null);
    setUser(null);
    setActiveOrg(null);
    toast("Logged out successfully", "info");
    router.push("/");
  };

  const setActiveOrgById = (orgId: string) => {
    if (!user) return;
    const match = user.organizations.find((o) => o.id === orgId);
    if (match) {
      setActiveOrg(match);
      localStorage.setItem("webnova_org_id", orgId);
      toast(`Switched organization to ${match.name}`, "info");
    }
  };

  const apiFetch = async (path: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (activeOrg) {
      headers.set("X-Org-Id", activeOrg.id);
    }
    // Set content-type to JSON by default if sending body
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const res = await fetch(`http://localhost:8080${path}`, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      logout();
      throw new Error("Unauthorized");
    }

    if (!res.ok) {
      const errMsg = await res.text().catch(() => "Unknown API Error");
      throw new Error(errMsg);
    }

    // Handle JSON or empty responses
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  };

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        activeOrg,
        loading,
        login,
        logout,
        apiFetch,
        refreshUser,
        setActiveOrgById,
        toast,
        toastMsg,
      }}
    >
      {children}

      {/* Elegant global Toast Notification */}
      {toastMsg && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3.5 rounded-xl border text-sm font-medium shadow-2xl transition-all duration-300 transform translate-y-0 scale-100 ${
          toastMsg.type === "success"
            ? "bg-emerald-950/90 border-emerald-800 text-emerald-300"
            : toastMsg.type === "error"
            ? "bg-rose-950/90 border-rose-800 text-rose-300"
            : "bg-slate-900/90 border-slate-800 text-slate-300"
        }`}>
          <span>{toastMsg.text}</span>
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
