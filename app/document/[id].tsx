import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Linking,ScrollView,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useLocalSearchParams,useRouter} from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import {supabase} from '../../src/supabase';
import {DeviceButton,device} from '../../src/components/DeviceUI';
import {documentMime,feedback,message,removeDocument,saveDocument} from '../../src/services/deviceService';
type Doc={file_name:string;file_size:number|null;mime_type:string|null;file_path:string};
export default function DocumentPage(){
 const {id}=useLocalSearchParams<{id:string}>();const router=useRouter();const [doc,setDoc]=useState<Doc|null>(null);const [asset,setAsset]=useState<DocumentPicker.DocumentPickerAsset|null>(null);const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [status,setStatus]=useState('');const lock=useRef(false);
 async function load(){const {data,error}=await supabase.from('documents').select('file_name,file_size,mime_type,file_path').eq('registration_id',id).maybeSingle();if(error)throw error;setDoc(data);}
 useEffect(()=>{void load().catch(e=>setError(message(e))).finally(()=>setLoading(false));},[id]);
 async function run(fn:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');setStatus('');try{await fn();}catch(e){setError(message(e));void feedback(false);}finally{lock.current=false;setBusy(false);}}
 const pick=()=>run(async()=>{const result=await DocumentPicker.getDocumentAsync({type:['application/pdf','image/jpeg','image/png','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],multiple:false,copyToCacheDirectory:true});if(!result.canceled){documentMime(result.assets[0]);setAsset(result.assets[0]);}});
 return <SafeAreaView style={{flex:1,backgroundColor:'#F7F7FC'}}><ScrollView contentContainerStyle={device.page}>
 <DeviceButton label="‹ Event Saya" disabled={busy} onPress={()=>router.replace('/my-events')}/><Text style={device.title}>Lampiran Dokumen</Text><Text style={device.muted}>Opsional • PDF, JPG, PNG, DOC, DOCX • Maks. 10 MB</Text>
 {!!error&&<Text style={device.error}>{error}</Text>}{!!status&&<Text style={device.good}>{status}</Text>}{loading?<ActivityIndicator/>:<><View style={device.card}><Text style={device.label}>Dokumen tersimpan</Text>{doc?<><Text>{doc.file_name}</Text><Text>Ukuran: {doc.file_size??'Tidak diketahui'} byte</Text><Text>MIME: {doc.mime_type??'-'}</Text><DeviceButton label="Buka dokumen" disabled={busy} onPress={()=>void run(async()=>{const {data,error}=await supabase.storage.from('event-documents').createSignedUrl(doc.file_path,60);if(error)throw error;await Linking.openURL(data.signedUrl);})}/><DeviceButton label="Hapus dokumen" disabled={busy} onPress={()=>void run(async()=>{try{await removeDocument(id);}finally{await load();}setStatus('Dokumen dihapus.');})}/></>:<Text>Belum ada dokumen.</Text>}</View>
 <View style={device.card}><DeviceButton label="Pilih dokumen" disabled={busy} onPress={()=>void pick()}/>{asset&&<><Text>Nama: {asset.name}</Text><Text>Ukuran: {asset.size??'Tidak diketahui'} byte</Text><Text>MIME: {documentMime(asset)}</Text><Text>URI: {asset.uri}</Text><DeviceButton label="Batalkan pilihan" disabled={busy} onPress={()=>setAsset(null)}/><DeviceButton label="Unggah / ganti dokumen" disabled={busy} onPress={()=>void run(async()=>{await saveDocument(id,asset);setAsset(null);await load();setStatus('Dokumen tersimpan.');void feedback(true);})}/></>}</View></>}
 </ScrollView></SafeAreaView>;
}
