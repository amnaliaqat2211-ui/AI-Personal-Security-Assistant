import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileSettings() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#00D9FF" />
        </TouchableOpacity>

        <Text style={styles.title}>Profile Settings</Text>

        <View style={{ width: 24 }} />
      </View>

      {/* PERSONAL INFO */}
      <TouchableOpacity onPress={() => router.push("/personal-info")}>
        <LinearGradient
          colors={["#00D9FF33", "#00D9FF10"]}
          style={styles.card}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="person-outline" size={22} color="#00D9FF" />
          </View>

          <View style={styles.textWrap}>
            <Text style={styles.cardTitle}>Personal Information</Text>
            <Text style={styles.sub}>Edit your name, email and phone</Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#00D9FF" />
        </LinearGradient>
      </TouchableOpacity>

     

      {/* SOS */}
     <TouchableOpacity
  onPress={() =>
    router.push("/sos-settings")
  }
>

  <LinearGradient
    colors={[
      "#EF444433",
      "#EF444410",
    ]}
    style={styles.card}
  >

    <View
      style={[
        styles.iconCircle,
        {
          borderColor: "#EF4444",
        },
      ]}
    >

      <Ionicons
        name="notifications-outline"
        size={22}
        color="#EF4444"
      />

    </View>

    <View style={styles.textWrap}>

      <Text style={styles.cardTitle}>
        SOS Preferences
      </Text>

      <Text style={styles.sub}>
        Set your SOS message and
        trigger
      </Text>

    </View>

    <Ionicons
      name="chevron-forward"
      size={20}
      color="#EF4444"
    />

  </LinearGradient>

</TouchableOpacity>

      {/* ADMIN */}
      <TouchableOpacity
  style={styles.card}
  onPress={() => router.push("/admin-dashboard")}
>
      <LinearGradient
        colors={["#22C55E33", "#22C55E10"]}
        style={styles.card}
      >
        <View style={[styles.iconCircle, { borderColor: "#22C55E" }]}>
          <Ionicons name="grid-outline" size={22} color="#22C55E" />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.cardTitle}>Admin Dashboard</Text>
          <Text style={styles.sub}>Manage users & system data</Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color="#22C55E" />
      </LinearGradient>
      </TouchableOpacity>

      {/* LOGOUT */}
      <TouchableOpacity
  style={styles.logout}
  onPress={async () => {

    await AsyncStorage.removeItem(
      "email"
    );

    router.replace("/login");

  }}
>

  <Ionicons
    name="log-out-outline"
    size={30}
    color="#FF5555"
  />

  <Text style={styles.logoutText}>
    Sign Out
  </Text>

</TouchableOpacity>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 25,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 24,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  iconCircle: {
    width: 45,
    height: 45,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#00D9FF",
    justifyContent: "center",
    alignItems: "center",
  },

  textWrap: {
    flex: 1,
    marginLeft: 12,
  },

  cardTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  sub: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 3,
  },

  logout: {
    marginTop: 25,
    padding: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#FF3B3B",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },

  logoutText: {
    color: "#FF3B3B",
    fontSize: 16,
    fontWeight: "600",
  },
});