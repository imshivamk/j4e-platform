import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true); // AUTH ONLY

  // 🔹 Fetch profile WITH retry logic for timeout errors
  const fetchProfile = async (userId, retryCount = 0) => {
    const MAX_RETRIES = 2;
    
    try {
      const { data, error } = await supabase?.from("profiles")?.select("*")?.eq("id", userId)?.single();

      if (error) {
        console.error("Profile fetch error:", error);
        setProfile(null);
        return;
      }

      setProfile(data);
    } catch (err) {
      // Retry on timeout errors
      if (err?.message?.includes('timed out') && retryCount < MAX_RETRIES) {
        console.warn(`Profile fetch timeout, retrying... (${retryCount + 1}/${MAX_RETRIES})`);
        setTimeout(() => fetchProfile(userId, retryCount + 1), 1000 * (retryCount + 1));
        return;
      }
      
      console.error("Profile fetch failed:", err);
      setProfile(null);
    }
  };

  // 🔹 Clear invalid session
  const clearSession = async () => {
    setUser(null);
    setProfile(null);
    // Clear all Supabase-related localStorage items
    Object.keys(localStorage)?.forEach(key => {
      if (key?.startsWith('sb-')) {
        localStorage.removeItem(key);
      }
    });
    localStorage.removeItem('supabase.auth.token');
    try {
      await supabase?.auth?.signOut({ scope: 'local' });
    } catch (err) {
      // Ignore signOut errors during cleanup
      console.debug('SignOut during cleanup:', err?.message);
    }
  };

  // 🔹 AUTH INITIALIZATION
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check for stale tokens before attempting session retrieval
        const storedSession = localStorage.getItem(`sb-${import.meta.env?.VITE_SUPABASE_URL?.split('//')?.[1]?.split('.')?.[0]}-auth-token`);
        
        if (storedSession) {
          try {
            const parsed = JSON.parse(storedSession);
            const expiresAt = parsed?.expires_at;
            
            // If token is expired or about to expire, clear it preemptively
            if (expiresAt && expiresAt * 1000 < Date.now()) {
              console.debug('Expired token detected, clearing session');
              await clearSession();
              setLoading(false);
              return;
            }
          } catch (parseErr) {
            // Invalid stored session, clear it
            console.debug('Invalid stored session, clearing');
            await clearSession();
            setLoading(false);
            return;
          }
        }

        const { data: { session }, error } = await supabase?.auth?.getSession();

        // Handle refresh token errors
        if (error) {
          const errorMsg = error?.message?.toLowerCase() || '';
          if (errorMsg?.includes('refresh') || 
              errorMsg?.includes('token') || 
              errorMsg?.includes('invalid')) {
            console.debug('Session error detected, clearing:', error?.message);
            await clearSession();
            setLoading(false);
            return;
          }
          throw error;
        }

        if (session?.user) {
          setUser(session?.user);
          fetchProfile(session?.user?.id); // async, non-blocking
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error("Auth init error:", err);
        await clearSession();
      } finally {
        setLoading(false); // 🔥 ALWAYS ENDS
      }
    };

    initAuth();

    const { data: { subscription } } =
      supabase?.auth?.onAuthStateChange(async (event, session) => {
        // Handle token refresh errors
        if (event === "TOKEN_REFRESHED") {
          console.debug('Token refreshed successfully');
        }
        
        if (event === "TOKEN_REFRESH_FAILED") {
          console.debug('Token refresh failed, clearing session');
          await clearSession();
          return;
        }

        if (event === "SIGNED_OUT") {
          setUser(null);
          setProfile(null);
          return;
        }

        if (session?.user) {
          setUser(session?.user);
          fetchProfile(session?.user?.id);
        }
      });

    return () => subscription?.unsubscribe();
  }, []);

  const value = {
    user,
    profile,
    loading,
    signIn: (email, password) =>
      supabase?.auth?.signInWithPassword({ email, password }),
    signUp: async (email, password, fullName, role, siteUrl = null) => {
      // Disable email confirmation to bypass SMTP issues
      const { data, error } = await supabase?.auth?.signUp({
        email,
        password,
        options: {
          emailRedirectTo: null, // Disable email confirmation
          data: {
            full_name: fullName,
            role,
          },
        },
      });
      if (error) throw error;
      return { data, error: null };
    },
    signOut: () => supabase?.auth?.signOut(),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};