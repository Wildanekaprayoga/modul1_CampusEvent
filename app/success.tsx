import React from "react";
import { Alert, ScrollView } from "react-native";
import { addToCalendar, message } from "../src/services/deviceService";
import { DeviceButton } from "../src/components/DeviceUI";
import { Pressable, StatusBar, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useEventInventory } from "../src/context/EventContext";
import { styles } from "../src/styles/styles";

export default function SuccessPage() {
  const router = useRouter();
  const { events } = useEventInventory();
  const { eventId, name, uploadWarning } = useLocalSearchParams<{
    eventId?: string | string[];
    name?: string | string[];
    uploadWarning?: string;
  }>();

  const finalEventId = Array.isArray(eventId) ? eventId[0] : eventId;
  const participantName = Array.isArray(name) ? name[0] : name;
  const event = events.find((item) => String(item.id) === String(finalEventId));

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={[styles.successPage,{flex:undefined,flexGrow:1,paddingVertical:24,gap:10}]}>
        <View style={styles.successIconBox}>
          <Text style={styles.successIcon}>✓</Text>
        </View>

        <Text style={styles.successEyebrow}>PENDAFTARAN BERHASIL</Text>
        <Text style={styles.successTitle}>Kamu sudah terdaftar!</Text>
        <Text style={styles.successText}>
          {participantName || "Participant"}, pendaftaran untuk
          {event ? ` “${event.title}”` : " event ini"} berhasil. Sampai bertemu di acara!
        </Text>

        <View style={styles.successInfoCard}>
          <Text style={styles.successInfoLabel}>SISA KUOTA</Text>
          <Text style={styles.successInfoValue}>
            {event ? `${event.seats} seats remaining` : "Data event tidak ditemukan"}
          </Text>
          <Text style={styles.successInfoText}>
            Jumlah kursi tersedia telah diperbarui.
          </Text>
        </View>

        {!!uploadWarning&&<Text style={{color:"#B42318"}}>{uploadWarning}</Text>}
        {event&&<DeviceButton label="Simpan jadwal ke kalender HP" onPress={()=>void addToCalendar(event).catch(e=>Alert.alert("Kalender",message(e)))}/>}
        <DeviceButton label="Event Saya" onPress={()=>router.replace("/my-events")}/>
        <Pressable
          style={styles.primaryWideButton}
          onPress={() => router.replace("/")}
        >
          <Text style={styles.primaryWideButtonText}>Kembali ke Beranda</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
