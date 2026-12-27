import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Image,ScrollView,Text,View,Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useLocalSearchParams,useRouter} from 'expo-router';
import * as Location from 'expo-location';
import {CameraView,useCameraPermissions,type CameraType} from 'expo-camera';
import {supabase} from '../../src/supabase';
import {useEventInventory} from '../../src/context/EventContext';
import {distanceMeters,feedback,message,submitAttendance} from '../../src/services/deviceService';
import {DeviceButton,device} from '../../src/components/DeviceUI';
export default function CheckIn(){
 const router=useRouter();const {id}=useLocalSearchParams<{id:string}>();const {events}=useEventInventory();
 const [eventId,setEventId]=useState<number|null>(null);const [done,setDone]=useState(false);const [loading,setLoading]=useState(true);
 const [pos,setPos]=useState<Location.LocationObject|null>(null);const [photo,setPhoto]=useState<string|null>(null);const [permission,requestPermission]=useCameraPermissions();
 const [facing,setFacing]=useState<CameraType>('back');const [cameraOpen,setCameraOpen]=useState(false);const [ready,setReady]=useState(false);const camera=useRef<CameraView>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const lock=useRef(false);
 const event=events.find(e=>e.id===eventId);const hasCoords=event?.latitude!=null&&event?.longitude!=null;
 const distance=pos&&event?.latitude!=null&&event?.longitude!=null?distanceMeters(pos.coords.latitude,pos.coords.longitude,event.latitude,event.longitude):null;
 const radius=event?.check_in_radius_m??100;
 useEffect(()=>{let alive=true;async function load(){try{const {data,error}=await supabase.from('registrations').select('event_id').eq('id',id).single();if(error)throw error;const {data:a,error:ae}=await supabase.from('attendance').select('id').eq('registration_id',id).maybeSingle();if(ae)throw ae;if(alive){setEventId(data.event_id);setDone(!!a);}}catch(e){if(alive)setError(message(e));}finally{if(alive)setLoading(false);}}void load();return()=>{alive=false}},[id]);
 async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await fn();}catch(e){setError(message(e));void feedback(false);}finally{lock.current=false;setBusy(false);}}
 const getLocation=()=>run(async()=>{setPos(null);const p=await Location.requestForegroundPermissionsAsync();if(!p.granted)throw new Error('Izin lokasi ditolak. Aktifkan di pengaturan HP.');if(!await Location.hasServicesEnabledAsync())throw new Error('Aktifkan GPS HP.');setPos(await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.High}));});
 const openCamera=()=>run(async()=>{if(Platform.OS==='web')throw new Error('Gunakan HP.');const p=permission?.granted?permission:await requestPermission();if(!p.granted)throw new Error('Izin kamera ditolak.');setReady(false);setPhoto(null);setCameraOpen(true);});
 const capture=()=>run(async()=>{if(!camera.current||!ready)throw new Error('Kamera belum siap.');const p=await camera.current.takePictureAsync({quality:0.6});if(!p?.uri)throw new Error('Foto gagal diambil.');setPhoto(p.uri);setCameraOpen(false);});
 const submit=()=>run(async()=>{if(!photo||!pos||distance===null||distance>radius)throw new Error('Lengkapi GPS dalam radius dan foto.');if(Date.now()-pos.timestamp>120000)throw new Error('Lokasi sudah lama. Ambil GPS ulang.');await submitAttendance(id,pos.coords,photo);setDone(true);setPhoto(null);void feedback(true);});
 return <SafeAreaView style={{flex:1,backgroundColor:'#F7F7FC'}}><ScrollView contentContainerStyle={device.page}>
 <DeviceButton label="‹ Event Saya" onPress={()=>router.replace('/my-events')} disabled={busy}/><Text style={device.title}>Presensi Event</Text><Text style={device.muted}>{event?.title}</Text>
 {!!error&&<Text style={device.error}>{error}</Text>}{loading?<ActivityIndicator/>:done?<Text style={device.good}>✓ Presensi berhasil tersimpan.</Text>:event?<><View style={device.card}><Text style={device.label}>1. Lokasi / GPS</Text><Text>Radius: {radius} meter</Text>{!hasCoords&&<Text style={device.error}>Koordinat event belum diatur oleh pengelola di Supabase.</Text>}
 <DeviceButton label="Ambil lokasi" onPress={()=>void getLocation()} disabled={busy||!hasCoords}/>{pos&&<><Text>Latitude: {pos.coords.latitude}</Text><Text>Longitude: {pos.coords.longitude}</Text><Text>Akurasi: {pos.coords.accuracy?.toFixed(1)??'Tidak diketahui'} m</Text><Text style={distance!==null&&distance<=radius?device.good:device.error}>Jarak: {distance?.toFixed(1)} m {distance!==null&&distance<=radius?'• Dalam radius':'• Di luar radius'}</Text></>}</View>
 <View style={device.card}><Text style={device.label}>2. Foto bukti kehadiran</Text>{cameraOpen?<><CameraView key={facing} ref={camera} style={{height:320,borderRadius:12}} facing={facing} onCameraReady={()=>setReady(true)} onMountError={(e:{message:string})=>{setError(e.message);setCameraOpen(false);}}/><DeviceButton label="Ganti kamera" onPress={()=>{setReady(false);setFacing((v:CameraType)=>v==='back'?'front':'back')}} disabled={busy}/><DeviceButton label="Ambil foto" onPress={()=>void capture()} disabled={busy||!ready}/><DeviceButton label="Tutup kamera" onPress={()=>setCameraOpen(false)} disabled={busy}/></>:<>{photo&&<Image source={{uri:photo}} style={{width:'100%',height:260,borderRadius:10}} resizeMode="contain"/>}<DeviceButton label={photo?'Ambil ulang foto':'Buka kamera'} onPress={()=>void openCamera()} disabled={busy}/></>}</View>
 <DeviceButton label={busy?'Memproses...':'Kirim presensi'} onPress={()=>void submit()} disabled={busy||!photo||distance===null||distance>radius}/></>:<Text>Data event belum tersedia. Kembali dan refresh daftar.</Text>}
 </ScrollView></SafeAreaView>;
}
