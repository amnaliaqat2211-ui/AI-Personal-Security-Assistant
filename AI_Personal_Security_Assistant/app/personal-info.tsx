import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";


import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const API = "https://security-backend-production-72c2.up.railway.app";

export default function PersonalInfo() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locationEnabled, setLocationEnabled] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useFocusEffect(
  React.useCallback(() => {
    loadProfile();
  }, [])
);


  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const res = await fetch(`${API}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      setUsername(data.username || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
  try {
    setSaving(true);

    const token = await AsyncStorage.getItem("token");

    const res = await fetch(`${API}/update-profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ username, email, phone }),
    });

    const data = await res.json();

    if (!res.ok) {
      Alert.alert("Error", data.detail || "Update failed");
      return;
    }

    // 🔥 IMPORTANT: reload from backend
    await loadProfile();

    Alert.alert("Success", "Profile updated");

  } catch (e) {
    console.log(e);
  } finally {
    setSaving(false);
  }
}; 
        

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#00D9FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#00D9FF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Personal Information</Text>

          <View style={{ width: 24 }} />
        </View>

        {/* AVATAR */}
        <View style={styles.avatarWrapper}>
          <LinearGradient
            colors={["#00D9FF", "#A855F7"]}
            style={styles.avatarBorder}
          >
            <View style={styles.avatar}>
              <Ionicons name="person" size={55} color="#00D9FF" />
            </View>
          </LinearGradient>

          <TouchableOpacity style={styles.editBtn}>
            <Ionicons name="pencil" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* NAME */}
        <LinearGradient colors={["#00D9FF22", "#00D9FF08"]} style={styles.card}>
          <Ionicons name="person-outline" size={22} color="#00D9FF" />

          <View style={styles.textWrap}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your name"
              placeholderTextColor="#64748B"
              style={styles.input}
            />
          </View>

          <Ionicons name="sparkles-outline" size={16} color="#00D9FF" />
        </LinearGradient>

        {/* EMAIL */}
        <LinearGradient colors={["#A855F722", "#A855F708"]} style={styles.card}>
          <Ionicons name="mail-outline" size={22} color="#A855F7" />

          <View style={styles.textWrap}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email"
              placeholderTextColor="#64748B"
              style={styles.input}
            />
          </View>

          <Ionicons name="sparkles-outline" size={16} color="#A855F7" />
        </LinearGradient>

        {/* PHONE */}
        <LinearGradient colors={["#22C55E22", "#22C55E08"]} style={styles.card}>
          <Ionicons name="call-outline" size={22} color="#22C55E" />

          <View style={styles.textWrap}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter phone number"
              placeholderTextColor="#64748B"
              style={styles.input}
            />
          </View>

          <Ionicons name="sparkles-outline" size={16} color="#22C55E" />
        </LinearGradient>

        {/* LOCATION */}
        <LinearGradient colors={["#00D9FF22", "#00D9FF08"]} style={styles.card}>
          <Ionicons name="location-outline" size={22} color="#00D9FF" />

          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.label}>Location Sharing</Text>
            <Text style={styles.sub}>
              Allow sharing your live location
            </Text>
          </View>

          <Switch value={locationEnabled} onValueChange={setLocationEnabled} />
        </LinearGradient>

        {/* SAVE BUTTON */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.9}>
          <LinearGradient
            colors={["#00D9FF", "#A855F7"]}
            style={styles.saveBtn}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="save-outline" size={20} color="#fff" />
                <Text style={styles.saveText}>Save Changes</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

      </ScrollView>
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
    marginBottom: 20,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  avatarWrapper: {
    alignItems: "center",
    marginBottom: 25,
  },

  avatarBorder: {
    padding: 3,
    borderRadius: 80,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#020617",
    justifyContent: "center",
    alignItems: "center",
  },

  editBtn: {
    position: "absolute",
    right: 120,
    bottom: 0,
    backgroundColor: "#1E3A8A",
    padding: 10,
    borderRadius: 20,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 24,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },

  textWrap: {
    flex: 1,
    marginLeft: 12,
  },

  label: {
    color: "#94A3B8",
    fontSize: 12,
    marginBottom: 4,
  },

  input: {
    color: "#fff",
    fontSize: 16,
    backgroundColor: "transparent", // 🔥 THIS KILLS INNER BOX
  },

  sub: {
    color: "#94A3B8",
    fontSize: 12,
  },

  saveBtn: {
    marginTop: 20,
    padding: 16,
    borderRadius: 30,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#020617",
  },
});

