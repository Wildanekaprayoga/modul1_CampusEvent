import React,{createContext,useCallback,useContext,useEffect,useState} from 'react';
import {EventItem} from '../data/events';
import {supabase,isSupabaseConfigured} from '../supabase';
import {useAuth} from './AuthContext';
type Registration={id:string;event_id:number;name:string;nim:string;created_at:string};
interface ContextValue{
 events:EventItem[];loading:boolean;refreshing:boolean;error:string|null;
 refreshEvents:()=>Promise<void>;registerSeat:(id:number,name:string,nim:string)=>Promise<string>;
 myRegistrations:()=>Promise<Registration[]>;cancelRegistration:(id:string)=>Promise<void>;
}
const Context=createContext<ContextValue|undefined>(undefined);

function databaseError(error: { code: string; message: string }) {
 if (error.code === 'PGRST205' || error.code === 'PGRST202') {
  return new Error('Database CampusEvent belum siap. Jalankan supabase/schema.sql di SQL Editor proyek Supabase.');
 }
 return new Error(error.message);
}

export function EventProvider({children}:{children:React.ReactNode}){
 const {user}=useAuth();
 const userId = user?.id;
 const [events,setEvents]=useState<EventItem[]>([]);
 const [loading,setLoading]=useState(false);const [refreshing,setRefreshing]=useState(false);const [error,setError]=useState<string|null>(null);
 const refreshEvents=useCallback(async()=>{
  if(!user||!isSupabaseConfigured){setEvents([]);return}
  setRefreshing(true);setError(null);
  try{
   const {data,error}=await supabase.from('events').select('id,title,category,date,time,location,seats,description,emoji,accentColor,softColor,latitude,longitude,check_in_radius_m').order('id');
   if(error)throw databaseError(error);setEvents((data||[]) as EventItem[]);
  }catch(e){setError(e instanceof Error?e.message:'Gagal memuat data cloud')}
  finally{setRefreshing(false);setLoading(false)}
 },[userId]);
 useEffect(()=>{setEvents([]);if(user){setLoading(true);void refreshEvents()}else{setLoading(false);setError(null)}},[user?.id,refreshEvents]);
 const registerSeat=async(eventId:number,name:string,nim:string)=>{
  if(!user)throw new Error('Login diperlukan');
  // Optimistic UI: turunkan jumlah kursi seketika; rollback bila transaksi gagal.
  const previous = events.find(event => event.id === eventId);
  const optimistic = previous && { ...previous, seats: Math.max(0, previous.seats - 1) };
  if (previous && optimistic) {
   setEvents(current => current.map(event => event === previous ? optimistic : event));
  }
  try {
   const { data, error } = await supabase.rpc('register_for_event', { p_event_id: eventId, p_name: name.trim(), p_nim: nim.trim() });
   if (error) throw databaseError(error);
   await refreshEvents();
   return String(data);
  } catch (error) {
   if (previous && optimistic) {
    setEvents(current => current.map(event => event === optimistic ? previous : event));
   }
   throw error;
  }
  };
 const myRegistrations = useCallback(async () => {
  if (!userId) return [];
  const { data, error } = await supabase.from('registrations').select('id,event_id,name,nim,created_at').eq('user_id',userId).order('created_at',{ascending:false});
  if (error) throw databaseError(error);
  return (data || []) as Registration[];
 }, [userId]);
 const cancelRegistration=async(id:string)=>{
  const {error}=await supabase.rpc('cancel_registration',{p_registration_id:id});
  if(error)throw databaseError(error);await refreshEvents();
 };
 return <Context.Provider value={{events,loading,refreshing,error,refreshEvents,registerSeat,myRegistrations,cancelRegistration}}>{children}</Context.Provider>;
}
export function useEventInventory(){const ctx=useContext(Context);if(!ctx)throw new Error('EventProvider tidak ditemukan');return ctx}
