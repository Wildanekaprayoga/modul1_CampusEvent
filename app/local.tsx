import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import type { NotificationRequest } from 'expo-notifications';
import { DeviceButton, device } from '../src/components/DeviceUI';
import { useAuth } from '../src/context/AuthContext';
import { useEventInventory } from '../src/context/EventContext';
import { useNotificationLog } from '../src/notifications/NotificationContext';
import { cancelEventReminder, ensureNotificationPermission, listEventReminders, scheduleEventNotification } from '../src/services/notificationService';
import type { ReminderKind } from '../src/services/notificationService';

export default function LocalScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { events } = useEventInventory();
  const last = useNotificationLog();
  const [selected, setSelected] = useState<number | null>(null);
  const [dailyTime, setDailyTime] = useState('07:00');
  const [scheduled, setScheduled] = useState<NotificationRequest[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  const ownerId = user?.id ?? '';
  const refresh = useCallback(async () => {
    if (ownerId) setScheduled(await listEventReminders(ownerId));
  }, [ownerId]);
  useEffect(() => {
    const update = () => void refresh().catch(e => setError(String(e.message ?? e)));
    update();
    const timer = setInterval(update, 2000);
    const sub = AppState.addEventListener('change', state => { if (state === 'active') update(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, [refresh]);
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); setStatus('');
    try { await action(); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { lock.current = false; setBusy(false); }
  }

  const schedule = (kind: ReminderKind) => run(async () => {
    const match = /^(\d{2}):(\d{2})$/.exec(dailyTime);
    if (kind === 'daily' && (!match || Number(match[1]) > 23 || Number(match[2]) > 59)) {
      throw new Error('Masukkan waktu yang sesuai misalnya 08:30.');
    }
    
    const event = events.find(e => e.id === selected);
    const id = await scheduleEventNotification(kind, ownerId, event, match ? { hour: Number(match[1]), minute: Number(match[2]) } : undefined);
    setStatus(kind === 'instant' ? 'Notifikasi instan dikirim ke sistem.' :
      (kind === 'delayed' ? 'Dijadwalkan 5 detik dari sekarang.' : 'Dijadwalkan setiap hari pukul ' + dailyTime + '.') + '\nID: ' + id);
  });
  return <SafeAreaView style={{ flex: 1, backgroundColor: '#F7F7FC' }}>
    <ScrollView contentContainerStyle={device.page}>
      <Pressable onPress={() => router.replace('/')}><Text style={{ color: '#7C3AED', fontSize: 16 }}>‹ Kembali ke Home</Text></Pressable>
      <Text style={device.title}>Pengingat Event</Text>
      <Text style={device.muted}>Pengingat event kampus langsung dari perangkat, tanpa server push.</Text>
      <View style={device.card}>
        <Text style={device.label}>Tujuan saat notifikasi diketuk</Text>
        <Pressable onPress={() => setSelected(null)} style={{padding: 10, borderRadius: 8, backgroundColor: selected === null ? '#EDE9FE' : '#F7F7FC'}}><Text style={{color:'#5B21B6'}}>Event Saya {selected === null ? '✓' : ''}</Text></Pressable>
        {events.map(event => <Pressable key={event.id} onPress={() => setSelected(event.id)} style={{padding:10,borderRadius:8,backgroundColor:selected===event.id?'#EDE9FE':'#F7F7FC'}}><Text style={{color:'#29234D'}}>{event.title} {selected===event.id?'✓':''}</Text></Pressable>)}
      </View>
      <View style={device.card}>
        <Text style={device.label}>Atur Pengingat</Text>
        <DeviceButton label="Aktifkan izin notifikasi" disabled={busy} onPress={() => void run(async () => { await ensureNotificationPermission(); setStatus('Izin notifikasi diberikan.'); })}/>
        {Platform.OS === 'android' && <DeviceButton label="Izinkan Alarm Tepat Waktu (Android)" disabled={busy} onPress={() => void run(async () => {
          const current = await Notifications.getExactAlarmPermissionsAsync();
          if (current.granted) { setStatus('Alarm tepat waktu sudah diizinkan.'); return; }
          if (!current.canAskAgain) throw new Error('Gunakan development build untuk pengaturan alarm tepat waktu.');
          const permission = await Notifications.requestExactAlarmPermissionsAsync();
          setStatus(permission.granted ? 'Alarm tepat waktu diizinkan.' : 'Alarm tidak diizinkan; waktu pengingat dapat bergeser.');
        })}/>}
        <DeviceButton label="Kirim Notifikasi Instan" disabled={busy} onPress={() => void schedule('instant')}/>
        <DeviceButton label="Jadwalkan 5 Detik" disabled={busy} onPress={() => void schedule('delayed')}/>
        <Text style={device.label}>Jam pengingat harian (format 24 jam)</Text>
        <TextInput accessibilityLabel="Jam pengingat harian" value={dailyTime} onChangeText={setDailyTime} placeholder="07:00" keyboardType="numbers-and-punctuation" maxLength={5} style={{borderWidth:1,borderColor:'#D8D3E8',borderRadius:8,padding:12,marginBottom:10,color:'#29234D'}} />
        <DeviceButton label={'Jadwalkan Harian • ' + dailyTime} disabled={busy} onPress={() => void schedule('daily')}/>
      </View>
      {!!status && <Text selectable style={device.good}>{status}</Text>}
      {!!error && <Text accessibilityRole="alert" style={device.error}>{error}</Text>}
      <View style={device.card}>
        <Text style={device.label}>Notifikasi Terjadwal ({scheduled.length})</Text>
        {!scheduled.length && <Text style={device.muted}>Belum ada pengingat yang terjadwal.</Text>}
        {scheduled.map(item => <View key={item.identifier} style={{borderTopWidth:1,borderTopColor:'#EDE9FE',paddingTop:10}}>
          <Text style={device.label}>{item.content.data?.kind === 'daily' ? 'Harian • ' + String(item.content.data?.hour ?? 7).padStart(2, '0') + ':' + String(item.content.data?.minute ?? 0).padStart(2, '0') : 'Tertunda • 5 detik'}</Text>
          <Text>{item.content.body}</Text>
          <Text selectable style={{fontSize:12,color:'#716B80'}}>ID: {item.identifier}</Text>
          <DeviceButton label="Batalkan Pengingat Ini" disabled={busy} onPress={() => void run(async () => {
            setStatus(await cancelEventReminder(item.identifier, ownerId) ? 'Pengingat berhasil dibatalkan.' : 'Pengingat sudah tidak terjadwal.');
          })}/>
        </View>)}
        <DeviceButton label="Refresh Jadwal" disabled={busy} onPress={() => void run(refresh)}/>
      </View>
      <View style={device.card}>
        <Text style={device.label}>Notifikasi Terakhir</Text>
        {last ? <><Text>{last.type}</Text><Text>{last.title}</Text><Text selectable style={device.muted}>{JSON.stringify(last.data, null, 2)}</Text></> : <Text style={device.muted}>Belum ada notifikasi diterima pada sesi ini.</Text>}
      </View>
      <DeviceButton label="Pengaturan Notifikasi →" onPress={() => router.push('/push')}/>
    </ScrollView>
  </SafeAreaView>;
}
