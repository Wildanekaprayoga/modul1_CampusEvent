import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
export function DeviceButton({label,onPress,disabled=false}:{label:string;onPress:()=>void;disabled?:boolean}){
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[device.button,disabled&&{opacity:0.45}]}><Text style={device.buttonText}>{label}</Text></Pressable>;
}
export const device=StyleSheet.create({page:{padding:20,gap:12},title:{fontSize:26,fontWeight:'900',color:'#29234D'},card:{backgroundColor:'white',borderRadius:14,padding:16,gap:8},label:{color:'#29234D',fontWeight:'700'},muted:{color:'#716B80'},button:{backgroundColor:'#7C3AED',padding:13,borderRadius:10,marginTop:6},buttonText:{color:'white',textAlign:'center',fontWeight:'700'},error:{color:'#B42318'},good:{color:'#15803D'}});
