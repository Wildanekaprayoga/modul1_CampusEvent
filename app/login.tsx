import React,{useState} from 'react';
import {ActivityIndicator,Alert,Image,KeyboardAvoidingView,Platform,Pressable,ScrollView,Text,TextInput,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {isSupabaseConfigured,supabase} from '../src/supabase';

export default function Login(){
 const [register,setRegister]=useState(false);
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');
 const [callsign,setCallsign]=useState('');const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const handleAuth=async()=>{
  if(busy)return;
  setMessage('');
  const cleanEmail=email.trim().toLowerCase();
  const cleanPassword=password.trim();
  const cleanCallsign=callsign.trim();
  if(!isSupabaseConfigured){setMessage('Layanan akun belum tersedia. Hubungi pengelola aplikasi.');return}
  if(!/^\S+@\S+\.\S+$/.test(cleanEmail)){setMessage('Masukkan alamat email yang valid.');return}
  if(cleanPassword.length<6){setMessage('Password minimal 6 karakter.');return}
  if(register && cleanCallsign.length<2){setMessage('Nama panggilan minimal 2 karakter.');return}
  setBusy(true);
  try{
    if(register){
      const {data,error}=await supabase.auth.signUp({email:cleanEmail,password:cleanPassword,options:{data:{callsign:cleanCallsign}}});
      if(error)throw error;
      if(!data.session){setMessage('Akun dibuat. Periksa email verifikasi (jika diaktifkan), lalu login.');setRegister(false)}
      else setMessage('Pendaftaran berhasil.');
    }else{
      const {error}=await supabase.auth.signInWithPassword({email:cleanEmail,password:cleanPassword});if(error)throw error;
      // AuthContext memperbarui sesi dan Stack.Protected mengarahkan ke halaman utama.
    }
  }catch(e){setMessage(e instanceof Error?e.message:'Autentikasi gagal. Silakan coba lagi.')}
  finally{setBusy(false)}
 };
 const field={backgroundColor:'#fff',borderColor:'#E2DDF1',borderWidth:1,borderRadius:12,padding:14,marginTop:8,color:'#29234D'} as const;
 return <SafeAreaView style={{flex:1,backgroundColor:'#F7F7FC'}}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
 <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,justifyContent:'center',padding:26}}>
 <Image source={require("../assets/icon.png")} accessibilityLabel="Logo CampusEvent" style={{width:78,height:78,borderRadius:22,alignSelf:"center",marginBottom:12}}/><Text style={{fontSize:30,fontWeight:'900',color:'#29234D',textAlign:'center'}}>CampusEvent</Text>
 <Text style={{textAlign:'center',color:'#77718B',marginTop:8,marginBottom:26}}>Temukan dan ikuti kegiatan kampusmu</Text>
 <View style={{backgroundColor:'white',padding:20,borderRadius:20}}>
 <Text style={{fontSize:22,fontWeight:'800',color:'#29234D'}}>{register?'Buat Akun Mahasiswa':'Masuk ke CampusEvent'}</Text>
 <Text style={{color:'#615C74',marginTop:12}}>Email</Text><TextInput value={email} onChangeText={setEmail} placeholder="nama@email.com" style={field} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} editable={!busy}/>
 {register&&<><Text style={{color:'#615C74',marginTop:12}}>Nama panggilan</Text><TextInput value={callsign} onChangeText={setCallsign} placeholder="Nama panggilan" style={field} autoCapitalize="words" editable={!busy}/></>}
 <Text style={{color:'#615C74',marginTop:12}}>Password</Text><TextInput value={password} onChangeText={setPassword} placeholder="Minimal 6 karakter" secureTextEntry style={field} editable={!busy}/>
 {!!message&&<Text style={{color:'#B42318',marginTop:14}}>{message}</Text>}
 <Pressable disabled={busy} onPress={handleAuth} style={{backgroundColor:busy?'#9990B8':'#7C3AED',padding:16,borderRadius:12,alignItems:'center',marginTop:20}}>{busy?<ActivityIndicator color="white"/>:<Text style={{color:'white',fontWeight:'800'}}>{register?'Daftar':'Login'}</Text>}</Pressable>
 <Pressable disabled={busy} onPress={()=>{setRegister(!register);setMessage('')}} style={{padding:16}}><Text style={{textAlign:'center',color:'#7C3AED'}}>{register?'Sudah punya akun? Login':'Belum punya akun? Daftar'}</Text></Pressable>
 </View></ScrollView></KeyboardAvoidingView></SafeAreaView>
}
