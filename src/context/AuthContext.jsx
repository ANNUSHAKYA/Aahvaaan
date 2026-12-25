'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import supabase, { isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext({
  user: null,
  session: null,
  profile: null,
  loading: true,
  signUp: async () => {},
  signIn: async () => {},
  signInWithGoogle: async () => {},
  signInWithOtp: async () => {},
  resetPasswordForEmail: async () => {},
  updatePassword: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch host profile from public.profiles
  const fetchProfile = async (userId) => {
    if (!userId || !isSupabaseConfigured) {
      setProfile(null);
      return null;
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        setProfile(data);
        return data;
      }
      return null;
    } catch (err) {
      console.warn('Error fetching profile:', err);
      return null;
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (!error && initialSession?.user) {
          if (isMounted) {
            setSession(initialSession);
            setUser(initialSession.user);
            await fetchProfile(initialSession.user.id);
          }
        }
      } catch (err) {
        console.warn('Auth session check error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    initAuth();

    if (!isSupabaseConfigured) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      const currentUser = newSession?.user || null;
      setUser(currentUser);
      if (currentUser) {
        await fetchProfile(currentUser.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // 1. Email + Password Sign Up
  const signUp = async ({ email, password, name, phone }) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Please check your .env.');
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name || 'Wedding Host',
          name: name || 'Wedding Host',
          phone: phone || '',
        },
      },
    });

    if (error) throw error;

    // In case triggers didn't fire immediately
    if (data?.user) {
      try {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: name || 'Wedding Host',
          phone: phone || '',
        });
        await fetchProfile(data.user.id);
      } catch (e) {
        // trigger may have handled it
      }
    }

    return data;
  };

  // 2. Email + Password Sign In (rate-limited server endpoint)
  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Please check your .env.');
    }

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'password', email, password }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.error || 'Login failed. Please try again.');
    }

    const { data: sessionRes } = await supabase.auth.getSession();
    const currentUser = sessionRes?.session?.user || null;
    if (currentUser) {
      setSession(sessionRes.session);
      setUser(currentUser);
      await fetchProfile(currentUser.id);
    }
    return json;
  };

  // 3. Continue with Google OAuth
  const signInWithGoogle = async (next = '/dashboard') => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Please check your .env.');
    }

    const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
    if (typeof document !== 'undefined') {
      document.cookie = `aahvaaan_auth_next=${encodeURIComponent(safeNext)}; Path=/; Max-Age=600; SameSite=Lax`;
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      },
    });

    if (error) throw error;
    return data;
  };

  // 3b. Sign in with Email OTP / Magic Link (rate-limited server endpoint)
  const signInWithOtp = async (email, next = '/dashboard') => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Please check your .env.');
    }

    const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
    if (typeof document !== 'undefined') {
      document.cookie = `aahvaaan_auth_next=${encodeURIComponent(safeNext)}; Path=/; Max-Age=600; SameSite=Lax`;
    }

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'otp',
        email,
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.error || 'Could not send login link.');
    }
    return json?.data || json;
  };

  // 4. Request Password Reset Link via Email
  const resetPasswordForEmail = async (email) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Please check your .env.');
    }

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) throw error;
    return data;
  };

  // 5. Update Password after reset
  const updatePassword = async (newPassword) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet. Please check your .env.');
    }

    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
    return data;
  };

  // 6. Sign Out
  const signOut = async () => {
    if (!isSupabaseConfigured) return;
    try {
      await supabase.auth.signOut();
    } finally {
      setUser(null);
      setSession(null);
      setProfile(null);
    }
  };

  const refreshProfile = async () => {
    if (user?.id) {
      return await fetchProfile(user.id);
    }
    return null;
  };

  const value = {
    user,
    session,
    profile,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithOtp,
    resetPasswordForEmail,
    updatePassword,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
