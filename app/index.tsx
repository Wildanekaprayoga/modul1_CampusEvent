import React, { useMemo, useState } from "react";
import {
  Pressable,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { EventItem } from "../src/data/events";
import { useEventInventory } from "../src/context/EventContext";
import { styles } from "../src/styles/styles";
import { useAuth } from "../src/context/AuthContext";

type CategoryFilter = "All" | EventItem["category"];

export default function HomePage() {
  const router = useRouter();
  const { events, loading, refreshing, error, refreshEvents } = useEventInventory();
  const {user,signOut}=useAuth();
  const [logoutBusy,setLogoutBusy]=useState(false);
  const [logoutError, setLogoutError] = useState('');
  const logout = async () => {
    setLogoutBusy(true);
    setLogoutError('');
    try {
      await signOut();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Gagal keluar. Silakan coba lagi.');
    } finally {
      setLogoutBusy(false);
    }
  };
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");

  const categories: CategoryFilter[] = [
    "All",
    "Technology",
    "Music",
    "Sport",
    "Creative",
  ];

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const sameCategory =
        selectedCategory === "All" || event.category === selectedCategory;

      const sameSearch = event.title
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      return sameCategory && sameSearch;
    });
  }, [events, search, selectedCategory]);

  const openEventDetail = (event: EventItem) => {
    router.push({
      pathname: "/event/[id]",
      params: { id: String(event.id) },
    });
  };

  const joinEvent = (event: EventItem) => {
    router.push({
      pathname: "/register/[id]",
      params: { id: String(event.id) },
    });
  };

  const renderEventCard = (event: EventItem) => {
    return (
      <View key={event.id} style={styles.eventCard}>
        <View
          style={[
            styles.eventAccent,
            { backgroundColor: event.accentColor },
          ]}
        />

        <View style={styles.eventBody}>
          <View style={styles.eventTopRow}>
            <View
              style={[
                styles.eventIcon,
                { backgroundColor: event.softColor },
              ]}
            >
              <Text style={styles.eventEmoji}>{event.emoji}</Text>
            </View>

            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{event.category}</Text>
            </View>
          </View>

          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventDescription}>{event.description}</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📅</Text>
            <Text style={styles.infoText}>
              {event.date} • {event.time}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📍</Text>
            <Text style={styles.infoText}>{event.location}</Text>
          </View>

          <View style={styles.eventFooter}>
            <View>
              <Text style={styles.seatCaption}>AVAILABLE</Text>
              <Text style={styles.seatValue}>{event.seats} seats</Text>
            </View>

            <View style={styles.actionRow}>
              <Pressable
                onPress={() => openEventDetail(event)}
                style={({ pressed }) => [
                  styles.detailButton,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text style={styles.detailButtonText}>Details</Text>
              </Pressable>

              <Pressable
                onPress={() => joinEvent(event)}
                style={({ pressed }) => [
                  styles.joinButton,
                  { backgroundColor: event.accentColor },
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.joinButtonText}>Join Event →</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>void refreshEvents()}/>}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.page}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>SELAMAT DATANG</Text>
            <Text style={styles.brand}>CampusEvent</Text>
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel="Notifikasi" onPress={()=>router.push('/local')} style={styles.profileButton}>
            <Text style={styles.profileEmoji}>🔔</Text>
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        <View style={{backgroundColor:'#fff',padding:12,borderRadius:14,marginBottom:10}}>
          <Text style={{color:'#29234D',fontWeight:'700'}}>{user?.email}</Text>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:10}}>
            <Pressable onPress={()=>router.push('/my-events')} style={{backgroundColor:'#EDE9FE',padding:10,borderRadius:10}}><Text style={{color:'#5B21B6'}}>Event Saya</Text></Pressable>
            <Pressable onPress={()=>router.push('/local')} style={{backgroundColor:'#EDE9FE',padding:10,borderRadius:10}}><Text style={{color:'#5B21B6'}}>Pengingat Event</Text></Pressable>
            <Pressable onPress={()=>router.push('/push')} style={{backgroundColor:'#EDE9FE',padding:10,borderRadius:10}}><Text style={{color:'#5B21B6'}}>Notifikasi</Text></Pressable>
            <Pressable onPress={()=>router.push('/vault')} style={{backgroundColor:'#EDE9FE',padding:10,borderRadius:10}}><Text style={{color:'#5B21B6'}}>Penyimpanan Aman</Text></Pressable>
            <Pressable disabled={logoutBusy} onPress={logout} style={{backgroundColor:'#FEE2E2',padding:10,borderRadius:10}}><Text style={{color:'#991B1B'}}>{logoutBusy?'Keluar...':'Keluar'}</Text></Pressable>
          </View>
          {!!logoutError && <Text accessibilityRole="alert" style={{ color: '#B42318', marginTop: 8 }}>{logoutError}</Text>}
        </View>
        {!!error&&<Text style={{color:'#B42318',marginBottom:8}}>Gagal memuat event: {error} — tarik ke bawah untuk coba lagi.</Text>}
        {loading&&<ActivityIndicator size="large" color="#7C3AED"/>}
        <View style={styles.hero}>
          <View style={styles.heroBubbleOne} />
          <View style={styles.heroBubbleTwo} />

          <View style={styles.heroTag}>
            <Text style={styles.heroTagText}>✨ CAMPUS EXPERIENCE</Text>
          </View>

          <Text style={styles.heroTitle}>
            Temukan pengalaman baru di kampus.
          </Text>

          <Text style={styles.heroSubtitle}>
            Jelajahi seminar, kompetisi, festival, dan kegiatan menarik di sekitarmu.
          </Text>

          <View style={styles.heroStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{events.length}</Text>
              <Text style={styles.statLabel}>Events</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{new Set(events.map(event => event.category)).size}</Text>
              <Text style={styles.statLabel}>Kategori</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{events.reduce((sum,event) => sum + event.seats,0)}</Text>
              <Text style={styles.statLabel}>Kursi</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Cari kegiatan kampus..."
            placeholderTextColor="#A49CAD"
            style={styles.searchInput}
          />
          <View style={styles.filterIconBox}>
            <Text style={styles.filterIcon}>☷</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/holidays")}
          style={({ pressed }) => [
            {
              backgroundColor: "#29234D",
              borderRadius: 18,
              padding: 17,
              marginTop: 16,
              marginBottom: 24,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            },
            pressed && { opacity: 0.82 },
          ]}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: "#C9C2FF", fontSize: 10, fontWeight: "800", letterSpacing: 1 }}>
              KALENDER KAMPUS
            </Text>
            <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "900", marginTop: 5 }}>
              Kalender Hari Libur Nasional
            </Text>
            <Text style={{ color: "#D9D5EA", fontSize: 11, marginTop: 5 }}>
              Rencanakan kegiatanmu dengan kalender libur nasional
            </Text>
          </View>
          <Text style={{ color: "#FFFFFF", fontSize: 24, fontWeight: "800" }}>→</Text>
        </Pressable>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>EXPLORE</Text>
            <Text style={styles.sectionTitle}>Categories</Text>
          </View>
          <Text style={styles.sectionHint}>Pilih kategori</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => {
            const active = selectedCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  active && styles.categoryChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    active && styles.categoryChipTextActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {events.length > 0 && <Pressable style={styles.featuredCard} onPress={() => openEventDetail(events[0])}>
          <View style={styles.featuredLeft}>
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>★ FEATURED EVENT</Text>
            </View>

            <Text style={styles.featuredTitle}>{events[0].title}</Text>
            <Text style={styles.featuredDescription}>
              {events[0].description}
            </Text>

            <Text style={styles.featuredDate}>📅 {events[0].date} • {events[0].time}</Text>
          </View>

          <View style={styles.featuredArtwork}>
            <View style={styles.artCircleOuter}>
              <View style={styles.artCircleInner}>
                <Text style={styles.artEmoji}>{events[0].emoji}</Text>
              </View>
            </View>
          </View>
        </Pressable>}

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>JELAJAHI</Text>
            <Text style={styles.sectionTitle}>Daftar Event</Text>
          </View>

          <View style={styles.resultCount}>
            <Text style={styles.resultCountText}>{filteredEvents.length}</Text>
          </View>
        </View>

        <View style={styles.eventList}>
          {filteredEvents.length > 0 ? (
            filteredEvents.map((event) => renderEventCard(event))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🔎</Text>
              <Text style={styles.emptyTitle}>Event tidak ditemukan</Text>
              <Text style={styles.emptyText}>
                Coba kata kunci atau kategori yang berbeda.
              </Text>
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
