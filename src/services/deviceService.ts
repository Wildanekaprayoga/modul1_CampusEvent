import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar/legacy';
import * as Haptics from 'expo-haptics';
import { File } from 'expo-file-system';
import { supabase } from '../supabase';
import type { EventItem } from '../data/events';
import type { DocumentPickerAsset } from 'expo-document-picker';

export const message = (e: unknown) => e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String(e.message) : String(e);
export async function feedback(ok: boolean) {
  try { await Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error); } catch { /* optional hardware feedback */ }
}
export function distanceMeters(a: number,b: number,c: number,d: number) {
  const rad = (n:number)=>n*Math.PI/180;
  const h=Math.sin(rad(c-a)/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;
  return 6371000*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
export async function addToCalendar(event: EventItem) {
  if (Platform.OS==='web') throw new Error('Gunakan Expo Go pada HP untuk kalender.');
  const [day,month,year]=event.date.trim().split(/\s+/);
  const months=['january','february','march','april','may','june','july','august','september','october','november','december'];
  const m=months.indexOf(month?.toLowerCase())+1;
  const start=new Date(`${year}-${String(m).padStart(2,'0')}-${day.padStart(2,'0')}T${event.time}:00+07:00`);
  if(!m||Number.isNaN(start.getTime())) throw new Error('Format tanggal event tidak valid.');
  // Durasi contoh 2 jam karena schema lama tidak memiliki waktu selesai.
  await Calendar.createEventInCalendarAsync({title:event.title,startDate:start,endDate:new Date(start.getTime()+7200000),location:event.location,notes:event.description,timeZone:'Asia/Jakarta'});
}
const allowed: Record<string,string> = {pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
export function documentMime(asset:DocumentPickerAsset) {
  const ext=asset.name.split('.').pop()?.toLowerCase()||'';
  const mime=allowed[ext];
  if(!mime) throw new Error('Gunakan PDF, JPG, PNG, DOC atau DOCX.');
  if(asset.size!==undefined && asset.size>10485760) throw new Error('Ukuran maksimal 10 MB.');
  return mime;
}
async function upload(bucket:string,reg:string,uri:string,mime:string,name:string) {
  if(Platform.OS==='web') throw new Error('Unggah menggunakan Expo Go di HP.');
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user) throw new Error('Silakan login kembali.');
  const file=new File(uri);
  if(file.size>10485760) throw new Error('Ukuran maksimal 10 MB.');
  const bytes=await file.arrayBuffer();
  if(!bytes.byteLength||bytes.byteLength>10485760) throw new Error('File kosong atau lebih dari 10 MB.');
  const path=`${user.id}/${reg}/${Date.now()}-${Math.random().toString(36).slice(2,10)}-${name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)}`;
  const {error}=await supabase.storage.from(bucket).upload(path,bytes,{contentType:mime,upsert:false});
  if(error) throw error;
  return {path,size:bytes.byteLength};
}
export async function saveDocument(reg:string,asset:DocumentPickerAsset) {
  const mime=documentMime(asset);
  const {data:old,error:readError}=await supabase.from('documents').select('file_path').eq('registration_id',reg).maybeSingle();
  if(readError) throw readError;
  const {path,size}=await upload('event-documents',reg,asset.uri,mime,asset.name);
  const {error}=await supabase.rpc('save_event_document',{p_registration_id:reg,p_file_name:asset.name,p_file_size:size,p_mime_type:mime,p_file_path:path});
  if(error){await supabase.storage.from('event-documents').remove([path]);throw error;}
  if(old?.file_path) await supabase.storage.from('event-documents').remove([old.file_path]);
}
export async function removeDocument(reg:string) {
  const {data,error}=await supabase.rpc('remove_event_document',{p_registration_id:reg});
  if(error) throw error;
  if(data){const {error:removeError}=await supabase.storage.from('event-documents').remove([data]);if(removeError)throw new Error('Metadata dihapus, tetapi penghapusan file gagal: '+removeError.message);}
}
export async function submitAttendance(reg:string,coords:{latitude:number;longitude:number;accuracy:number|null},uri:string) {
  let path: string;
  try {
    const uploaded = await upload('attendance-photos',reg,uri,'image/jpeg','attendance.jpg');
    path = uploaded.path;
  } catch (error) {
    throw new Error('GAGAL UPLOAD FOTO: ' + message(error));
  }

  const {error}=await supabase.rpc('check_in_event',{
    p_registration_id:reg,
    p_latitude:coords.latitude,
    p_longitude:coords.longitude,
    p_accuracy_m:coords.accuracy,
    p_photo_path:path
  });
  if(error) {
    await supabase.storage.from('attendance-photos').remove([path]);
    throw new Error('GAGAL SIMPAN PRESENSI: ' + error.message);
  }
}
