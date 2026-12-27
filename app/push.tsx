import React, { useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { DeviceButton, device } from '../src/components/DeviceUI';
import { useEventInventory } from '../src/context/EventContext';
import { useNotificationLog } from '../src/notifications/NotificationContext';
import { checkPushReceipt, registerForPushNotificationsAsync, sendTestPush } from '../src/services/notificationService';

export default function PushScreen() {
  const router = useRouter();
  const { events } = useEventInventory();
  const last = useNotificationLog();
  const [token, setToken] = useState('');
  const [ticket, setTicket] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); setStatus('');
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { lock.current = false; setBusy(false); }
  }
  const payload = selected === null ? { screen: '/my-events' } : { screen: '/event/[id]', eventId: String(selected) };
  return <SafeAreaView style={{flex:1,backgroundColor:'#F7F7FC'}}>
    <ScrollView contentContainerStyle={device.page}>
      <Pressable onPress={() => router.replace('/')}><Text style={{color:'#7C3AED',fontSize:16}}>‹ Kembali ke Home</Text></Pressable>
      <Text style={device.title}>Pengaturan Notifikasi</Text>
      <Text style={device.muted}>Aktifkan pengumuman event dan kelola notifikasi perangkat.</Text>
      <View style={device.card}>
        <Text style={device.label}>Notifikasi Perangkat</Text>
        <Text style={device.muted}>{busy?'Memproses...':token?'Perangkat terdaftar pada Expo Push Service.':'Belum terdaftar.'}</Text>
        <DeviceButton label="Daftarkan Perangkat / Ambil Token" disabled={busy} onPress={() => void run(async () => {
          setToken(''); setTicket('');
          setToken(await registerForPushNotificationsAsync());
          setStatus('Token Expo berhasil diperoleh.');
        })}/>
        <Text selectable style={{color:'#29234D',backgroundColor:'#F7F7FC',padding:12,borderRadius:8}}>{token || 'Token akan tampil di sini.'}</Text>
        <DeviceButton label="Salin Token" disabled={busy || !token} onPress={() => void run(async () => { await Clipboard.setStringAsync(token); setStatus('Token disalin.'); })}/>
      </View>
      <View style={device.card}>
        <Text style={device.label}>Diagnostik Pengiriman</Text>
        <Text style={device.muted}>Pilih halaman tujuan untuk memeriksa pengiriman notifikasi.</Text>
        <Pressable onPress={()=>setSelected(null)} style={{padding:10,borderRadius:8,backgroundColor:selected===null?'#EDE9FE':'#F7F7FC'}}><Text>Event Saya {selected===null?'✓':''}</Text></Pressable>
        {events.map(event => <Pressable key={event.id} onPress={()=>setSelected(event.id)} style={{padding:10,borderRadius:8,backgroundColor:selected===event.id?'#EDE9FE':'#F7F7FC'}}><Text>{event.title} {selected===event.id?'✓':''}</Text></Pressable>)}
        <Text style={device.label}>Data JSON</Text>
        <Text selectable style={{backgroundColor:'#F7F7FC',padding:12,borderRadius:8}}>{JSON.stringify(payload,null,2)}</Text>
        <DeviceButton label="Salin Payload JSON" disabled={busy} onPress={()=>void run(async()=>{await Clipboard.setStringAsync(JSON.stringify(payload));setStatus('Payload disalin.');})}/>
        <DeviceButton label="Buka Expo Push Tool" disabled={busy} onPress={()=>void run(async()=>{await Linking.openURL('https://expo.dev/notifications');})}/>
        <DeviceButton label="Kirim Push ke HP Ini (HTTP)" disabled={busy || !token} onPress={()=>void run(async()=>{
          setTicket('');
          const id=await sendTestPush(token,selected===null?undefined:String(selected));
          setTicket(id);setStatus('Expo menerima permintaan. Ketuk banner jika tiba; ticket bukan bukti pesan telah sampai.');
        })}/>
        {!!ticket && <><Text selectable style={device.muted}>Push ticket: {ticket}</Text><DeviceButton label="Periksa Push Receipt" disabled={busy} onPress={()=>void run(async()=>setStatus(await checkPushReceipt(ticket)))}/></>}
      </View>
      {!!status && <Text accessibilityRole="alert" style={device.good}>{status}</Text>}
      {!!error && <Text accessibilityRole="alert" style={device.error}>{error}</Text>}
      <View style={device.card}>
        <Text style={device.label}>Notifikasi Terakhir / Detail</Text>
        {last?<><Text>{last.type}</Text><Text>{last.title}</Text><Text selectable style={device.muted}>{JSON.stringify(last.data,null,2)}</Text></>:<Text style={device.muted}>Belum ada notifikasi diterima pada sesi ini.</Text>}
      </View>
      <DeviceButton label="Atur Pengingat →" onPress={()=>router.push('/local')}/>
    </ScrollView>
  </SafeAreaView>;
}
