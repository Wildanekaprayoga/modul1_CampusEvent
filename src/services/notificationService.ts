import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

export const CHANNEL_ID = 'campus-events';
function usesCustomChannel() {
  return Platform.OS === 'android' && Constants.executionEnvironment !== 'storeClient';
}

// Foreground: tetap tampilkan banner, suara, dan daftar notifikasi.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationPermission() {
  if (Platform.OS === 'web') throw new Error('Gunakan aplikasi Android/iOS untuk notifikasi.');
  if (usesCustomChannel()) {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Pengingat CampusEvent',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#7C3AED',
      sound: 'default',
    });
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) throw new Error('Izin notifikasi ditolak. Aktifkan di Pengaturan HP.');
}

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'web' || !Device.isDevice) {
    throw new Error('Gunakan perangkat fisik Android/iOS.');
  }
  if (Platform.OS === 'android' && Constants.executionEnvironment === 'storeClient') {
    throw new Error('Notifikasi jarak jauh tidak tersedia di Expo Go Android. Gunakan aplikasi CampusEvent yang terinstal.');
  }
  await ensureNotificationPermission();
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new Error('Project ID EAS belum ada. Jalankan eas init, lalu konfigurasi FCM dan development build.');
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

export type ReminderKind = 'instant' | 'delayed' | 'daily';
export async function scheduleEventNotification(kind: ReminderKind, ownerId: string, event?: { id: number; title: string }, dailyTime?: { hour: number; minute: number }) {
  await ensureNotificationPermission();
  const data = {
    source: 'campus-local',
    ownerId,
    kind,
    ...(kind === 'daily' && dailyTime ? { hour: dailyTime.hour, minute: dailyTime.minute } : {}),
    screen: event ? '/event/[id]' : '/my-events',
    ...(event ? { eventId: String(event.id) } : {}),
  };
  const customChannel = usesCustomChannel();
  const channelOptions = customChannel ? { channelId: CHANNEL_ID } : {};
  const trigger: Notifications.NotificationTriggerInput = kind === 'instant'
    ? (customChannel ? { channelId: CHANNEL_ID } : null)
    : kind === 'delayed'
      ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, repeats: false, ...channelOptions }
      : { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: dailyTime?.hour ?? 7, minute: dailyTime?.minute ?? 0, ...channelOptions };
  return Notifications.scheduleNotificationAsync({
    content: {
      title: kind === 'instant' ? 'CampusEvent • Info Event' : 'CampusEvent • Pengingat Event',
      body: event ? 'Jangan lewatkan ' + event.title + '!' : 'Cek jadwal dan persiapan event kampusmu.',
      sound: 'default',
      data,
    },
    trigger,
  });
}

export async function listEventReminders(ownerId: string) {
  if (Platform.OS === 'web') return [];
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  return requests.filter(item => item.content.data?.source === 'campus-local' && item.content.data?.ownerId === ownerId);
}

export async function cancelEventReminder(identifier: string, ownerId: string) {
  const requests = await listEventReminders(ownerId);
  if (!requests.some(item => item.identifier === identifier)) return false;
  await Notifications.cancelScheduledNotificationAsync(identifier);
  return true;
}

// Pengujian HTTP sungguhan ke Expo Push Service, bukan simulasi lokal.
export async function sendTestPush(token: string, eventId?: string) {
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      to: token, title: 'CampusEvent • Pengumuman', body: 'Ada kabar baru mengenai event kampus! Ketuk untuk membuka aplikasi.',
      sound: 'default', channelId: CHANNEL_ID, priority: 'high',
      data: eventId ? { screen: '/event/[id]', eventId } : { screen: '/my-events' },
    }),
  });
  if (!response.ok) throw new Error('Expo Push Service HTTP ' + response.status);
  const result = await response.json();
  const ticket = Array.isArray(result.data) ? result.data[0] : result.data;
  if (ticket?.status !== 'ok' || !ticket.id) throw new Error(ticket?.message ?? 'Expo tidak menerima pesan.');
  return String(ticket.id);
}

export async function checkPushReceipt(ticketId: string) {
  const response = await fetch('https://exp.host/--/api/v2/push/getReceipts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ids: [ticketId] }),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const result = await response.json();
  const receipt = result.data?.[ticketId];
  if (!receipt) return 'Receipt belum tersedia. Coba lagi nanti.';
  if (receipt.status !== 'ok') throw new Error(receipt.message ?? 'Pengiriman push gagal.');
  return 'Receipt OK: layanan push menerima pesan. Pastikan banner muncul di HP.';
}
