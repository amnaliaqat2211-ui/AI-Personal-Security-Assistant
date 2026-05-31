import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addContact, updateContact } from "../services/api";

const API = "https://security-backend-production-72c2.up.railway.app";

export default function EmergencyContacts() {
  const router = useRouter();

  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [editingPhone, setEditingPhone] = useState(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // 🔥 FETCH CONTACTS
  useEffect(() => {
  fetchContacts();
}, []);
  const fetchContacts = async () => {
  try {
    const token = await AsyncStorage.getItem("token");

    const res = await fetch(`${API}/contacts`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setContacts(data.contacts || []);
  } catch (err) {
    console.log("Fetch error:", err);
  }
};
   
  // ➕ ADD / ✏ UPDATE
 const handleSave = async () => {
  if (!name || !phone) {
    Alert.alert("Error", "Enter name & phone");
    return;
  }

  try {
    const token = await AsyncStorage.getItem("token");

    if (editingId) {
      await updateContact(token, {
        old_phone: editingId,
        name,
        phone,
      });
    } else {
      await addContact(token, { name, phone });
    }

    // ✅ ONLY if success
    setName("");
    setPhone("");
    setEditingId(null);
    fetchContacts();

  } catch (error:any) {
    console.log("SAVE ERROR:", error.message);
    Alert.alert("Error", error.message);
  }
};
    
    

  // ❌ DELETE
  const handleDelete = async (item: any) => {
    try {
      const token = await AsyncStorage.getItem("token");

      await fetch(`${API}/delete-contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ phone: item.phone }),
      });

      fetchContacts();
    } catch (err) {
      console.log("Delete error:", err);
    }
  };

  // ✏ EDIT
  const handleEdit = (item: any) => {
    setName(item.name);
    setPhone(item.phone);
    setEditingPhone(item.phone);
    setEditingId(item.phone); // 🔥 IMPORTANT
  };

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#00E5FF" />
        </TouchableOpacity>

        <Text style={styles.title}>Emergency Contacts</Text>
        <View />
      </View>

      {/* INPUT */}
      <View style={styles.inputBox}>
        <TextInput
          placeholder="Name"
          placeholderTextColor="#888"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TextInput
          placeholder="Phone"
          placeholderTextColor="#888"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
        />

        <TouchableOpacity style={styles.addBtn} onPress={handleSave}>
          <Text style={{ color: "#fff" }}>
            {editingPhone ? "Update" : "Add Contact"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <FlatList
        data={contacts}
        keyExtractor={(item: any, index) => index.toString()}
        renderItem={({ item }: any) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.phone}>{item.phone}</Text>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <Ionicons name="pencil" size={20} color="#00E5FF" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => handleDelete(item)}>
                <Ionicons name="trash" size={20} color="red" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

// 🎨 SAME UI (UNCHANGED)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    paddingTop: 40,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },

  title: {
    color: "#fff",
    fontSize: 18,
  },

  inputBox: {
    padding: 20,
  },

  input: {
    borderBottomWidth: 1,
    borderColor: "#00E5FF",
    color: "#fff",
    marginBottom: 10,
    padding: 5,
  },

  addBtn: {
    backgroundColor: "#00E5FF",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  card: {
    margin: 10,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#00E5FF",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  name: {
    color: "#fff",
    fontSize: 16,
  },

  phone: {
    color: "#94A3B8",
  },
});