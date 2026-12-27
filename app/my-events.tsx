import React,{useCallback,useEffect,useState} from 'react';
import {Alert,ActivityIndicator,Pressable,ScrollView,Text,View} from 'react-native';
import {useFocusEffect,useRouter} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useEventInventory} from '../src/context/EventContext';
import {supabase} from '../src/supabase';
import {DeviceButton} from '../src/components/DeviceUI';
import {addToCalendar,message,feedback} from '../src/services/deviceService';
type Entry={id:string;event_id:number;name:string;nim:string;created_at:string};
export default function MyEvents(){
 const router=useRouter();const {events,myRegistrations,cancelRegistration}=useEventInventory();
 const [data,setData]=useState<Entry[]>([]);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState<string|null>(null);const [error,setError]=useState('');
 const [attended,setAttended]=useState<string[]>([]);
 const [confirmId, setConfirmId] = useState<string | null>(null);
 const [loadFailed, setLoadFailed] = useState(false);
 const load=useCallback(async()=>{setLoading(true);setError('');try{setData(await myRegistrations());const {data:a,error:ae}=await supabase.from('attendance').select('registration_id');if(ae)throw ae;setAttended((a||[]).map(x=>x.registration_id));setLoadFailed(false)}catch(e){setLoadFailed(true);setError(e instanceof Error?e.message:'Gagal mengambil data')}finally{setLoading(false)}},[myRegistrations]);
 useFocusEffect(useCallback(()=>{void load()},[load]));
 const cancel=async(id:string)=>{setBusy(id);setError('');try{const {data:d}=await supabase.from('documents').select('file_path').eq('registration_id',id).maybeSingle();const {data:a}=await supabase.from('attendance').select('photo_path').eq('registration_id',id).maybeSingle();await cancelRegistration(id);if(d?.file_path)await supabase.storage.from('event-documents').remove([d.file_path]);if(a?.photo_path)await supabase.storage.from('attendance-photos').remove([a.photo_path]);void feedback(true);setData(current=>current.filter(item=>item.id!==id));setConfirmId(null);await load()}catch(e){setError(e instanceof Error?e.message:'Gagal membatalkan')}finally{setBusy(null)}};
 return <SafeAreaView style={{flex:1,backgroundColor:'#F7F7FC'}}><ScrollView contentContainerStyle={{padding:20}}>
 <Pressable onPress={()=>router.replace('/')}><Text style={{color:'#7C3AED',fontSize:16}}>‹ Kembali</Text></Pressable>
 <Text style={{fontSize:26,fontWeight:'900',color:'#29234D',marginVertical:18}}>Event Saya</Text>
 <Text style={{color:'#716B80',marginBottom:14}}>Kelola pendaftaran, jadwal, dokumen, dan kehadiranmu.</Text>
 {!!error&&<Text style={{color:'#B42318'}}>{error}</Text>}
 {loading?<ActivityIndicator size="large" color="#7C3AED"/>:data.length===0?(!loadFailed&&<Text>Belum ada pendaftaran di akun ini. Pilih event di Home dan kirim formulir untuk menambahkannya.</Text>):data.map(item=><View key={item.id} style={{backgroundColor:'white',borderRadius:14,padding:18,marginBottom:12}}>
 <Text style={{fontWeight:'800',fontSize:17,color:'#29234D'}}>{events.find(e=>e.id===item.event_id)?.title||`Event ${item.event_id}`}</Text>
 <Text style={{color:'#696274',marginTop:8}}>{item.name} • {item.nim}</Text>
 <DeviceButton label={attended.includes(item.id)?"✓ Lihat status presensi":"Check-in GPS + Foto"} disabled={busy!==null} onPress={()=>router.push({pathname:"/check-in/[id]",params:{id:item.id}})}/>
 <DeviceButton label="Kelola lampiran dokumen" disabled={busy!==null} onPress={()=>router.push({pathname:"/document/[id]",params:{id:item.id}})}/>
 <DeviceButton label="Simpan ke kalender HP" disabled={busy!==null||!events.find(e=>e.id===item.event_id)} onPress={()=>{const event=events.find(e=>e.id===item.event_id);if(event)void addToCalendar(event).catch(e=>Alert.alert("Kalender",message(e)));}}/>
 {confirmId===item.id&&<Text style={{marginTop:12}}>Kursi akan dikembalikan ke event.</Text>}
 <Pressable disabled={busy!==null} onPress={()=>confirmId===item.id?void cancel(item.id):setConfirmId(item.id)} style={{backgroundColor:'#FEE2E2',padding:12,borderRadius:9,marginTop:12}}><Text style={{color:'#991B1B'}}>{busy===item.id?'Memproses...':confirmId===item.id?'Ya, batalkan':'Batalkan Pendaftaran'}</Text></Pressable>
 {confirmId===item.id&&<Pressable disabled={busy!==null} onPress={()=>setConfirmId(null)} style={{padding:12}}><Text style={{color:'#7C3AED'}}>Pertahankan pendaftaran</Text></Pressable>}
 </View>)}
 <Pressable disabled={loading||busy!==null} onPress={()=>void load()} style={{padding:15}}><Text style={{color:'#7C3AED',textAlign:'center'}}>Refresh Daftar</Text></Pressable>
 </ScrollView></SafeAreaView>
}
