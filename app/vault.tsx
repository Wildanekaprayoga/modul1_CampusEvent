import React,{useState} from 'react';
import {Platform,Pressable,Text,TextInput,View} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {useRouter} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
const TOKEN_KEY='campusevent_demo_license_token';
const isWeb = Platform.OS === 'web';
export default function Vault(){
 const router=useRouter();const [token,setToken]=useState('');const [stored,setStored]=useState('');const [status,setStatus]=useState('');
 const [demoToken, setDemoToken] = useState('');
 const [busy, setBusy] = useState(false);
 const run = async (operation: () => Promise<void>) => {
   setBusy(true);
   try {
     await operation();
   } catch (error) {
     setStatus(error instanceof Error ? error.message : 'Operasi gagal');
   } finally {
     setBusy(false);
   }
 };
 const save = async () => {
   const value = token.trim();
   if (!value) {
     setStatus('Isi token terlebih dahulu.');
     return;
   }
   if (isWeb) setDemoToken(value);
   else await SecureStore.setItemAsync(TOKEN_KEY, value);
   setStored('');
   setStatus(isWeb ? 'Token tersimpan sementara.' : 'Token tersimpan secara aman.');
 };
 const load = async () => {
   const value = isWeb ? demoToken : await SecureStore.getItemAsync(TOKEN_KEY);
   setStored(value ?? '');
   setStatus(value ? 'Token berhasil dibaca.' : 'Token belum tersimpan.');
 };
 const wipe = async () => {
   if (isWeb) setDemoToken('');
   else await SecureStore.deleteItemAsync(TOKEN_KEY);
   setStored('');
   setStatus('Token telah dihapus.');
 };
 const action=(label:string,operation:()=>Promise<void>)=><Pressable disabled={busy} onPress={()=>void run(operation)} style={{backgroundColor:busy?'#9990B8':'#7C3AED',borderRadius:12,padding:15,marginBottom:10}}><Text style={{color:'white',textAlign:'center',fontWeight:'700'}}>{label}</Text></Pressable>;
 return <SafeAreaView style={{flex:1,backgroundColor:'#F7F7FC',padding:22}}>
 <Pressable onPress={()=>router.canGoBack() ? router.back() : router.replace('/')}><Text style={{color:'#7C3AED'}}>‹ Kembali</Text></Pressable>
 <Text style={{fontSize:24,fontWeight:'900',color:'#29234D',marginTop:22}}>Penyimpanan Aman</Text>
 <Text style={{color:'#716B80',marginBottom:22}}>{isWeb ? 'Penyimpanan permanen tersedia pada aplikasi seluler.' : 'Simpan dan kelola token lisensi secara aman di perangkat ini.'}</Text>
 <TextInput value={token} onChangeText={setToken} placeholder="Token Lisensi" autoCapitalize="none" autoCorrect={false} editable={!busy} style={{backgroundColor:'white',borderWidth:1,borderColor:'#E2DDF1',padding:14,borderRadius:12,marginBottom:18}}/>
 {action('Simpan Token', save)}
 {action('Baca Token', load)}
 {action('Hapus Token', wipe)}
 <View style={{backgroundColor:'white',padding:16,borderRadius:12}}><Text>{status}</Text><Text style={{marginTop:10}}>Token terbaca: {stored||'(kosong)'}</Text></View>
 </SafeAreaView>
}
