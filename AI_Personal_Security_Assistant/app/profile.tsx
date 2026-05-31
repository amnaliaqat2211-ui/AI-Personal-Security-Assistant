import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";

import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Profile() {
  const router = useRouter();

  const [user, setUser] = useState({
    username: "User Name",
    email: "user@example.com",
  });

  useFocusEffect(
  useCallback(() => {
    const fetchUser = async () => {
      try {
        const token = await AsyncStorage.getItem("token");

        const res = await fetch(
          "https://security-backend-production-72c2.up.railway.app/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();

        setUser({
          username: data.username,
          email: data.email,
        });

      } catch (error) {
        console.log("Profile fetch error:", error);
      }
    };

    fetchUser();
  }, [])
);

  const handleLogout = async () => {
  await AsyncStorage.removeItem("token");
  router.replace("/login");
};

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color="#00E5FF" />
        </TouchableOpacity>

        <Text style={styles.title}>Profile</Text>

        <View style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color="#00E5FF" />
        </View>
      </View>

      {/* AVATAR */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={50} color="#00E5FF" />
        </View>

        <TouchableOpacity style={styles.editIcon}onPress={() => router.push("/personal-info")}>
          <Ionicons name="pencil" size={16} color="#fff" />
        </TouchableOpacity>

        {/* ✅ Dynamic data */}
        <Text style={styles.name}>{user.username}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>

      {/* CARD 1 */}
      <View style={styles.card}>
        
        <View style={styles.row}>
          <Ionicons name="shield-checkmark" size={22} color="#00E5FF" />
          <View style={styles.rowText}>
            <Text style={styles.label}>Security Status</Text>
            <Text style={styles.green}>You are protected</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.row}onPress={() => router.push("/emergency-contacts")}>
          <Ionicons name="people" size={22} color="#00E5FF" />
          <View style={styles.rowText}>
            <Text style={styles.label}>Emergency Contacts</Text>
            <Text style={styles.orange}>Not Added</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.row}>
          <Ionicons name="location" size={22} color="#00E5FF" />
          <View style={styles.rowText}>
            <Text style={styles.label}>Location Sharing</Text>
            <Text style={styles.green}>Enabled</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* CARD 2 */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/profile-settings")}
      >
        <View style={styles.row}>
          <Ionicons name="settings" size={22} color="#00E5FF" />
          <View style={styles.rowText}>
            <Text style={styles.label}>Manage Profile</Text>
            <Text style={styles.sub}>Go to profile settings</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </View>
      </TouchableOpacity>

      {/* LOGOUT */}
      <TouchableOpacity style={styles.logout}onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="red" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    paddingTop: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#00E5FF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#00E5FF",
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },
  avatarContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#00E5FF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#00E5FF",
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },
  editIcon: {
    position: "absolute",
    right: 110,
    top: 90,
    backgroundColor: "#1E3A8A",
    padding: 8,
    borderRadius: 20,
  },
  name: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
    marginTop: 12,
  },
  email: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#00E5FF",
    backgroundColor: "#020617",
    shadowColor: "#00E5FF",
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowText: {
    flex: 1,
    marginLeft: 10,
  },
  label: {
    color: "#fff",
    fontSize: 14,
  },
  sub: {
    color: "#94A3B8",
    fontSize: 12,
  },
  green: {
    color: "#22C55E",
    fontSize: 12,
  },
  orange: {
    color: "#F59E0B",
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#1E293B",
    marginVertical: 12,
  },
  logout: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "red",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  logoutText: {
    color: "red",
    fontSize: 16,
  },
});