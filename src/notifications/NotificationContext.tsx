import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRootNavigationState, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { routeToMissionScreen } from './routes';
import '../services/notificationService';

type NotificationLog = { type: string; title: string; data: Record<string, unknown> };
const Context = createContext<NotificationLog | null>(null);
export function useNotificationLog() { return useContext(Context); }

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const navigation = useRootNavigationState();
  const { user, loading } = useAuth();
  const [log, setLog] = useState<NotificationLog | null>(null);
  const [pending, setPending] = useState<Notifications.NotificationResponse | null>(null);
  const lastHandled = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let active = true;
    // Tiba ketika aplikasi foreground; catat payload tanpa memindahkan layar.
    const received = Notifications.addNotificationReceivedListener(notification => {
      const { title, data } = notification.request.content;
      setLog({ type: 'Foreground • diterima', title: title ?? '', data: data ?? {} });
    });
    // Tap dari banner/tray saat aplikasi masih hidup.
    const response = Notifications.addNotificationResponseReceivedListener(value => {
      if (value.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) setPending(value);
    });
    // Cold start: baca tap yang menyebabkan aplikasi dibuka dari kondisi tertutup.
    void Notifications.getLastNotificationResponseAsync().then(value => {
      if (active && value?.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
        setPending(current => current ?? value);
      }
    }).catch(error => console.warn('Gagal membaca respons notifikasi:', error));
    return () => { active = false; received.remove(); response.remove(); };
  }, []);

  useEffect(() => {
    if (!pending || loading || !user || !navigation?.key) return;
    const { identifier, content } = pending.notification.request;
    const key = identifier + ':' + pending.actionIdentifier;
    if (lastHandled.current !== key) {
      lastHandled.current = key;
      const data = content.data ?? {};
      // Pengingat lokal akun lain tidak boleh membuka layar data pengguna sekarang.
      const destination = data.ownerId && data.ownerId !== user.id ? { pathname: '/' as const } : routeToMissionScreen(data);
      setLog({ type: 'Notifikasi diketuk • routing', title: content.title ?? '', data });
      router.push(destination);
      void Notifications.clearLastNotificationResponseAsync().catch(console.warn);
    }
    setPending(null);
  }, [pending, user, loading, navigation?.key, router]);

  return <Context.Provider value={log}>{children}</Context.Provider>;
}
