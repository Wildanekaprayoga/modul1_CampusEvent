import * as DocumentPicker from "expo-document-picker";
import { documentMime, feedback, saveDocument, message } from "../../src/services/deviceService";
import { DeviceButton } from "../../src/components/DeviceUI";
import React, { useMemo, useRef, useState } from "react";
import {
  Pressable,
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useEventInventory } from "../../src/context/EventContext";
import { styles } from "../../src/styles/styles";

export default function RegistrationPage() {
  const router = useRouter();
  const { events, registerSeat } = useEventInventory();
  const [asset,setAsset]=useState<DocumentPicker.DocumentPickerAsset|null>(null);
  const [picking,setPicking]=useState(false);
  async function pickDocument(){setPicking(true);setSaveError('');try{const result=await DocumentPicker.getDocumentAsync({type:['application/pdf','image/jpeg','image/png','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],copyToCacheDirectory:true,multiple:false});if(!result.canceled){documentMime(result.assets[0]);setAsset(result.assets[0]);}}catch(e){setSaveError(message(e));}finally{setPicking(false);}}
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const submittedRef = useRef(false);
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const [name, setName] = useState("");
  const [nim, setNim] = useState("");

  const eventId = Array.isArray(id) ? id[0] : id;
  const event = useMemo(
    () => events.find((item) => String(item.id) === String(eventId)),
    [eventId, events]
  );

  const canSubmit =
    name.trim().length > 2 &&
    nim.trim().length > 4 &&
    Boolean(event && event.seats > 0);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const submitRegistration = async () => {
    if (!event || !canSubmit || submittedRef.current) {
      return;
    }

    submittedRef.current = true;
    setSaving(true);setSaveError('');
    let regId:string;
    try {
      regId=await registerSeat(event.id, name, nim);
    } catch (error) {
      void feedback(false);
      submittedRef.current = false;
      setSaveError(error instanceof Error ? error.message : 'Gagal mendaftar');
      setSaving(false);
      return;
    }
    let uploadWarning="";
    if(asset){try{await saveDocument(regId,asset);}catch(e){uploadWarning="Pendaftaran berhasil, lampiran gagal: "+message(e)+". Coba ulang di Event Saya.";}}
    void feedback(true);
    router.replace({
      pathname: "/success",
      params: {
        eventId: String(event.id),
        name: name.trim(),
        uploadWarning,
        registrationId:regId,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.formPage}
      >
        <View style={styles.navRow}>
          <Pressable style={styles.backButton} onPress={goBack}>
            <Text style={styles.backButtonText}>‹</Text>
          </Pressable>
          <Text style={styles.navTitle}>Pendaftaran</Text>
          <View style={styles.navSpacer} />
        </View>

        <View style={styles.formHero}>
          <Text style={styles.formHeroEmoji}>📝</Text>
          <Text style={styles.formHeroTitle}>Amankan tempatmu</Text>
          <Text style={styles.formHeroText}>
            {event?.title ?? "Campus Event"}
          </Text>
          <Text style={styles.formHeroText}>
            {event ? `${event.seats} seats available` : "Event tidak ditemukan"}
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>NAMA LENGKAP</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Masukkan nama lengkap"
            placeholderTextColor="#AAA1B4"
            style={styles.formInput}
          />

          <Text style={[styles.inputLabel, styles.inputLabelSpacing]}>NIM</Text>
          <TextInput
            value={nim}
            onChangeText={setNim}
            placeholder="Masukkan NIM"
            placeholderTextColor="#AAA1B4"
            keyboardType="number-pad"
            style={styles.formInput}
          />

          <Text style={[styles.inputLabel,styles.inputLabelSpacing]}>LAMPIRAN (OPSIONAL)</Text>
          <DeviceButton label={picking?"Memilih...":"Pilih dokumen"} disabled={saving||picking} onPress={()=>void pickDocument()}/>
          {asset&&<><Text>{asset.name} • {asset.size??"?"} byte</Text><Text>{documentMime(asset)}</Text><DeviceButton label="Hapus pilihan" disabled={saving} onPress={()=>setAsset(null)}/></>}
        </View>

        <Pressable
          disabled={!canSubmit || saving || picking}
          onPress={submitRegistration}
          style={({ pressed }) => [
            styles.primaryWideButton,
            (!canSubmit || saving) && styles.disabledButton,
            pressed && canSubmit && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.primaryWideButtonText}>
            {saving ? "Menyimpan..." : "Konfirmasi Pendaftaran"}
          </Text>
        </Pressable>

        {!!saveError && <Text style={{color: '#B42318', marginTop: 12}}>{saveError}</Text>}
        <Text style={styles.formHint}>Periksa kembali nama, NIM, dan lampiran sebelum mendaftar.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
