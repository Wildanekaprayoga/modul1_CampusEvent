import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { getNationalHolidays } from "../src/services/holidayService";
import type { HolidayItem } from "../src/types/holiday";

function formatHolidayDate(date: string): string {
  const parsedDate = new Date(`${date}T00:00:00`);
  return parsedDate.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function HolidaysPage() {
  const router = useRouter();
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setErrorMessage(null);

    // .then() menangani hasil Promise ketika API berhasil.
    // .catch() menangani Promise ketika API gagal.
    // .finally() selalu dijalankan untuk mengakhiri loading.
    getNationalHolidays()
      .then((holidayObjects) => {
        if (isMounted) {
          setHolidays(holidayObjects);
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          const message =
            error instanceof Error
              ? error.message
              : "Terjadi kesalahan saat mengambil data.";
          setErrorMessage(message);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [reloadCount]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.page}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.navRow}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>‹</Text>
          </Pressable>
          <Text style={styles.navTitle}>Campus Calendar</Text>
          <View style={styles.navSpacer} />
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>KALENDER KAMPUS</Text>
          <Text style={styles.title}>Hari Libur Nasional</Text>
          <Text style={styles.subtitle}>
            Rencanakan jadwal kegiatanmu berdasarkan hari libur nasional.
          </Text>
          <View style={styles.apiBadge}>
            <View style={styles.apiDot} />
            <Text style={styles.apiBadgeText}>SUMBER: NAGER.DATE</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>INDONESIA</Text>
            <Text style={styles.sectionTitle}>
              Daftar Hari Libur {new Date().getFullYear()}
            </Text>
          </View>
          <Pressable
            onPress={() => setReloadCount((current) => current + 1)}
            style={styles.refreshButton}
            disabled={loading}
          >
            <Text style={styles.refreshButtonText}>↻ Refresh</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color="#6D5CE8" />
            <Text style={styles.stateTitle}>Mengambil data...</Text>
            <Text style={styles.stateText}>
              Mohon tunggu sebentar.
            </Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateEmoji}>⚠️</Text>
            <Text style={styles.stateTitle}>Data gagal dimuat</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <Text style={styles.stateText}>
              Periksa koneksi internet, lalu coba kembali.
            </Text>
            <Pressable
              onPress={() => setReloadCount((current) => current + 1)}
              style={styles.retryButton}
            >
              <Text style={styles.retryButtonText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            <View style={styles.resultBanner}>
              <Text style={styles.resultNumber}>{holidays.length}</Text>
              <Text style={styles.resultText}>hari libur tersedia</Text>
            </View>
            {holidays.map((holiday) => (
              <View key={holiday.id} style={styles.holidayCard}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateDay}>
                    {new Date(`${holiday.date}T00:00:00`).getDate()}
                  </Text>
                  <Text style={styles.dateMonth}>
                    {new Date(`${holiday.date}T00:00:00`).toLocaleDateString(
                      "id-ID",
                      { month: "short" }
                    )}
                  </Text>
                </View>
                <View style={styles.holidayContent}>
                  <Text style={styles.holidayName}>{holiday.localName}</Text>
                  <Text style={styles.holidayEnglish}>{holiday.name}</Text>
                  <Text style={styles.holidayDate}>
                    {formatHolidayDate(holiday.date)}
                  </Text>
                  <Text style={styles.holidayType}>
                    {holiday.isGlobal ? "Berlaku nasional" : "Wilayah tertentu"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.sourceText}>
          Sumber kalender: Nager.Date
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  safeArea: { flex: 1, backgroundColor: "#F7F7FC" },
  page: { padding: 20, paddingBottom: 40 },
  navRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    marginBottom: 22,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  backButtonText: { color: "#28243A", fontSize: 32, lineHeight: 36 },
  navTitle: { color: "#28243A", fontSize: 16, fontWeight: "800" as const },
  navSpacer: { width: 42 },
  hero: {
    backgroundColor: "#252044",
    borderRadius: 24,
    padding: 22,
    marginBottom: 26,
  },
  eyebrow: {
    color: "#C6BFFF",
    fontSize: 10,
    fontWeight: "800" as const,
    letterSpacing: 1.4,
  },
  title: { color: "#FFFFFF", fontSize: 27, fontWeight: "900" as const, marginTop: 10 },
  subtitle: { color: "#D8D5E8", fontSize: 13, lineHeight: 20, marginTop: 8 },
  apiBadge: {
    alignSelf: "flex-start" as const,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    backgroundColor: "#38315F",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },
  apiDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#6EE7B7", marginRight: 7 },
  apiBadgeText: { color: "#E9E6FF", fontSize: 9, fontWeight: "800" as const, letterSpacing: 0.8 },
  sectionHeading: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    marginBottom: 14,
  },
  sectionEyebrow: { color: "#8A829B", fontSize: 10, fontWeight: "800" as const, letterSpacing: 1.2 },
  sectionTitle: { color: "#29243C", fontSize: 19, fontWeight: "900" as const, marginTop: 3 },
  refreshButton: { backgroundColor: "#EAE7FF", paddingHorizontal: 13, paddingVertical: 10, borderRadius: 12 },
  refreshButtonText: { color: "#5949C8", fontSize: 12, fontWeight: "800" as const },
  stateCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 26,
    alignItems: "center" as const,
    marginBottom: 18,
  },
  stateEmoji: { fontSize: 34, marginBottom: 8 },
  stateTitle: { color: "#29243C", fontSize: 17, fontWeight: "900" as const, marginTop: 12 },
  stateText: { color: "#827C91", fontSize: 12, lineHeight: 19, textAlign: "center" as const, marginTop: 7 },
  errorText: { color: "#C2414B", fontSize: 12, textAlign: "center" as const, marginTop: 8 },
  retryButton: { backgroundColor: "#6D5CE8", paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12, marginTop: 16 },
  retryButtonText: { color: "#FFFFFF", fontWeight: "800" as const },
  list: { gap: 11 },
  resultBanner: { flexDirection: "row" as const, alignItems: "center" as const, backgroundColor: "#E8F7F0", borderRadius: 14, padding: 13, marginBottom: 3 },
  resultNumber: { color: "#16734D", fontSize: 20, fontWeight: "900" as const, marginRight: 9 },
  resultText: { color: "#27694F", fontSize: 12, fontWeight: "700" as const },
  holidayCard: { flexDirection: "row" as const, backgroundColor: "#FFFFFF", borderRadius: 17, padding: 14, alignItems: "center" as const },
  dateBox: { width: 58, height: 62, borderRadius: 14, backgroundColor: "#F0EDFF", alignItems: "center" as const, justifyContent: "center" as const, marginRight: 13 },
  dateDay: { color: "#5949C8", fontSize: 22, fontWeight: "900" as const },
  dateMonth: { color: "#7569C6", fontSize: 11, fontWeight: "800" as const, textTransform: "uppercase" as const },
  holidayContent: { flex: 1 },
  holidayName: { color: "#2D2840", fontSize: 14, fontWeight: "900" as const },
  holidayEnglish: { color: "#8B8499", fontSize: 11, marginTop: 2 },
  holidayDate: { color: "#615B70", fontSize: 11, marginTop: 7 },
  holidayType: { color: "#16845B", fontSize: 10, fontWeight: "800" as const, marginTop: 5 },
  infoCard: { backgroundColor: "#FFFFFF", borderRadius: 17, padding: 17, marginTop: 22 },
  infoTitle: { color: "#302B44", fontSize: 14, fontWeight: "900" as const },
  infoText: { color: "#777185", fontSize: 12, lineHeight: 19, marginTop: 7 },
  sourceText: { color: "#9A94A6", fontSize: 10, textAlign: "center" as const, marginTop: 18 },
};
