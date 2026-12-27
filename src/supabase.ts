import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
export const isSupabaseConfigured = url.startsWith('https://') && key.length > 15 && !url.includes('YOUR-PROJECT');
// Sesi tersimpan dalam Keychain (iOS) / Keystore (Android), bukan AsyncStorage.
const secureAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};
// Hanya satu instance klien untuk seluruh aplikasi.
export const supabase = createClient(
  isSupabaseConfigured ? url : 'https://invalid-config.supabase.co',
  isSupabaseConfigured ? key : 'missing-publishable-key',
  { auth: {
    storage: Platform.OS === 'web' ? undefined : secureAdapter,
    autoRefreshToken: true,
    persistSession: Platform.OS !== 'web',
    detectSessionInUrl: false,
  } }
);
