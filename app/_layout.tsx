import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { NotificationProvider } from '../src/notifications/NotificationContext';
import { EventProvider } from '../src/context/EventContext';

function ProtectedLayout(){
  const {user,loading}=useAuth();
  if(loading)return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F7FC'}}><ActivityIndicator size="large" color="#7C3AED" /></View>;
  return <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:'#F7F7FC'}}}>
    <Stack.Protected guard={!user}><Stack.Screen name="login" /></Stack.Protected>
    <Stack.Protected guard={!!user}>
      <Stack.Screen name="index" />
      <Stack.Screen name="event/[id]" />
      <Stack.Screen name="register/[id]" />
      <Stack.Screen name="success" />
      <Stack.Screen name="holidays" />
      <Stack.Screen name="my-events" />
      <Stack.Screen name="vault" />
      <Stack.Screen name="local" />
      <Stack.Screen name="push" />
      <Stack.Screen name="check-in/[id]" />
      <Stack.Screen name="document/[id]" />
    </Stack.Protected>
  </Stack>
}
export default function RootLayout(){return <AuthProvider><EventProvider><NotificationProvider><ProtectedLayout/></NotificationProvider></EventProvider></AuthProvider>}
