import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../supabase';

type AuthValue = { user: User | null; session: Session | null; loading: boolean; signOut: () => Promise<void> };
const AuthContext = createContext<AuthValue | undefined>(undefined);
export function AuthProvider({children}:{children:React.ReactNode}) {
  const [session,setSession] = useState<Session|null>(null);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    if (!isSupabaseConfigured) {setLoading(false); return;}
    let active = true;
    // INITIAL_SESSION is emitted after Supabase restores the persisted session.
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,newSession)=>{
      if (!active) return;
      setSession(newSession);
      setLoading(false);
    });
    const syncAutoRefresh = (state: string | null) => {
      if (state === 'active') void supabase.auth.startAutoRefresh();
      else if (state !== null) void supabase.auth.stopAutoRefresh();
    };
    const appStateSubscription = Platform.OS === 'web'
      ? undefined
      : AppState.addEventListener('change', syncAutoRefresh);
    if (appStateSubscription) syncAutoRefresh(AppState.currentState ?? null);
    return () => {
      active = false;
      subscription.unsubscribe();
      appStateSubscription?.remove();
      if (appStateSubscription) void supabase.auth.stopAutoRefresh();
    };
  },[]);
  const signOut = async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
  };
  return <AuthContext.Provider value={{user:session?.user??null,session,loading,signOut}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error('AuthProvider tidak ditemukan');return ctx}
