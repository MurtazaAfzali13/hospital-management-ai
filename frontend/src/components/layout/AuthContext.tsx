"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "@/i18n/routing";

export type UserRole = "patient" | "doctor" | "admin";

export interface AuthProfile {
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  tazkira_number: string | null;
}

interface AuthContextValue {
  user: User | null;
  profile: AuthProfile | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  isProfileComplete: boolean;
  dashboardHref: string;
  bookingHref: string;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadAuthState = useCallback(async () => {
    try {
      const supabase = createClient();
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (!currentUser) {
        setUser(null);
        setProfile(null);
        return;
      }

      setUser(currentUser);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("role, full_name, phone, tazkira_number")
        .eq("id", currentUser.id)
        .single();

      setProfile(
        profileData
          ? {
              role: (profileData.role as UserRole) || "patient",
              full_name: profileData.full_name ?? null,
              phone: profileData.phone ?? null,
              tazkira_number: profileData.tazkira_number ?? null,
            }
          : null
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    loadAuthState();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      if (session?.user) {
        timeoutId = setTimeout(() => {
          loadAuthState();
        }, 0);
      } else {
        setUser(null);
        setProfile(null);
        setIsLoading(false);
      }
    });

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      subscription.unsubscribe();
    };
  }, [loadAuthState]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push("/");
    router.refresh();
  }, [router]);

  const isLoggedIn = Boolean(user);
  const isProfileComplete = Boolean(
    profile?.phone?.trim() && profile?.tazkira_number?.trim()
  );

  // محاسبه متمرکز مسیر داشبورد بر اساس نقش و تکمیل بودن پروفایل
  let dashboardHref = "/dashboard/patient/profile";
  if (profile?.role === "doctor") {
    dashboardHref = "/dashboard/doctor";
  } else if (profile?.role === "admin") {
    dashboardHref = "/dashboard/admin";
  } else if (isProfileComplete) {
    dashboardHref = "/dashboard/patient";
  }

  // مسیر هوشمند برای تمام دکمه‌های «رزرو نوبت» در کل سایت
  const bookingHref = isLoggedIn ? dashboardHref : "/login";

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoggedIn,
        isLoading,
        isProfileComplete,
        dashboardHref,
        bookingHref,
        signOut,
        refreshAuth: loadAuthState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}