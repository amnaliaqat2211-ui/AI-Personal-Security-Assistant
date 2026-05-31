import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { registerUser } from "../services/api";

export default function Register() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contact, setContact] = useState("");

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: "",
    contact: "",
  });

  const validate = (field: string, value: string) => {
    let error = "";

    switch (field) {
      case "username":
        if (!value.trim()) error = "Username required";
        else if (value.length < 3) error = "Min 3 characters";
        break;

      case "email":
        if (!value.trim()) error = "Email required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          error = "Enter valid email";
        break;

      case "password":
        if (!value) error = "Password required";
        else if (value.length < 6) error = "Min 6 characters";
        break;

      case "contact":
        if (!value) error = "Contact required";
        else if (!/^[0-9]{10,15}$/.test(value))
          error = "10–15 digits only";
        break;
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const isValid =
    !errors.username &&
    !errors.email &&
    !errors.password &&
    !errors.contact &&
    username &&
    email &&
    password &&
    contact;

  const handleRegister = async () => {
    if (!isValid) {
      Alert.alert("Error", "Fix all fields first");
      return;
    }

    setLoading(true);

    try {
      const savedSettings =
  await AsyncStorage.getItem(
    "sos_settings"
  );

let customMessage =
  "🚨 Emergency! I need help.";

if (savedSettings) {

  const parsed =
    JSON.parse(savedSettings);

  customMessage =
    parsed.sosMessage;
}

const data = await registerUser({

  username,
  email,
  password,

  contacts: [
    {
      name: "Emergency",
      phone: contact,
    },
  ],

  sos_message:
    customMessage,
});

      if (data.detail || data.message === "User already exists") {
        Alert.alert("Account Exists", "Please login instead");
        router.replace("/login"); // correct flow
        return;
      }

      Alert.alert("Success", "Account created successfully");
      router.replace("/login");

    } catch {
      Alert.alert("Error", "Server not reachable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#020617", "#020617", "#0a0f2c"]}
      style={styles.container}
    >
      {/* ✅ BUBBLES RESTORED */}
      <View style={styles.bubble1} />
      <View style={styles.bubble2} />

      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>

        <TextInput
          placeholder="Username"
          placeholderTextColor="#94a3b8"
          style={[styles.input, errors.username && styles.errorBorder]}
          onChangeText={(t) => {
            setUsername(t);
            validate("username", t);
          }}
        />
        {errors.username ? <Text style={styles.error}>{errors.username}</Text> : null}

        <TextInput
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          style={[styles.input, errors.email && styles.errorBorder]}
          onChangeText={(t) => {
            setEmail(t);
            validate("email", t);
          }}
        />
        {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}

        <TextInput
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          style={[styles.input, errors.password && styles.errorBorder]}
          onChangeText={(t) => {
            setPassword(t);
            validate("password", t);
          }}
        />
        {errors.password ? <Text style={styles.error}>{errors.password}</Text> : null}

        <TextInput
          placeholder="Emergency Contact"
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
          style={[styles.input, errors.contact && styles.errorBorder]}
          onChangeText={(t) => {
            setContact(t);
            validate("contact", t);
          }}
        />
        {errors.contact ? <Text style={styles.error}>{errors.contact}</Text> : null}

        <TouchableOpacity
          onPress={handleRegister}
          disabled={!isValid || loading}
          style={[styles.button, (!isValid || loading) && { opacity: 0.5 }]}
        >
          <LinearGradient
            colors={["#3b82f6", "#2563eb"]}
            style={styles.buttonInner}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Register</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.link}>
          Already have an account?{" "}
          <Text style={styles.linkBlue} onPress={() => router.push("/login")}>
            Login
          </Text>
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },

  // ✅ YOUR ORIGINAL BUBBLES
  bubble1: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: "rgba(59,130,246,0.12)",
    top: 60,
    right: -30,
  },
  bubble2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(59,130,246,0.15)",
    bottom: 80,
    left: -50,
  },

  card: {
    width: "85%",
    padding: 25,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },

  title: {
    color: "#fff",
    fontSize: 26,
    textAlign: "center",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    padding: 14,
    color: "#fff",
    marginBottom: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },

  errorBorder: {
    borderColor: "red",
  },

  error: {
    color: "red",
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 5,
  },

  button: {
    marginTop: 10,
    borderRadius: 12,
    overflow: "hidden",
  },

  buttonInner: {
    padding: 15,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },

  link: {
    color: "#94a3b8",
    marginTop: 15,
    textAlign: "center",
  },

  linkBlue: {
    color: "#60a5fa",
  },
});