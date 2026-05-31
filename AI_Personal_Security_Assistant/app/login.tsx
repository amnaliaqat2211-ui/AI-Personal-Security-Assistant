import { Ionicons } from "@expo/vector-icons";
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
import { loginUser } from "../services/api";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const [valid, setValid] = useState({
    email: false,
    password: false,
  });

  // 🔥 SAME VALIDATION STYLE AS REGISTER
  const validate = (field: string, value: string) => {
    let error = "";
    let isValid = false;

    switch (field) {
      case "email":
        if (!value.trim()) error = "Email required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          error = "Enter valid email";
        else isValid = true;
        break;

      case "password":
        if (!value) error = "Password required";
        else if (value.length < 6) error = "Min 6 characters";
        else isValid = true;
        break;
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
    setValid((prev) => ({ ...prev, [field]: isValid }));
  };

  const allValid = valid.email && valid.password;
 const handleLogin = async () => {

  setLoading(true);

  try {

    const res = await loginUser({
      email: email,
      password: password,
    });

    console.log(
      "LOGIN RESPONSE:",
      res
    );

    // ✅ CHECK SUCCESS FIRST

    if (
      res.message ===
      "Login successful"
    ) {

      // ✅ SAVE TOKEN SAFELY

      await AsyncStorage.setItem(
        "token",
        res.access_token || ""
      );

      await AsyncStorage.setItem(
        "email",
        res.email || ""
      );

      // ✅ GO TO APP

      router.replace("/explore");

    } else {

      // ❌ LOGIN FAILED

      Alert.alert(
        "Error",
        res.message || "Login failed"
      );

    }

  } catch (error) {

    console.log(
      "LOGIN ERROR:",
      error
    );

    Alert.alert(
      "Error",
      "Something went wrong"
    );

  } finally {

    setLoading(false);

  }
};

  
  return (
    <LinearGradient
      colors={["#020617", "#020617", "#0a0f2c"]}
      style={styles.container}
    >
      {/* BUBBLES (UNCHANGED) */}
      <View style={styles.bubble1} />
      <View style={styles.bubble2} />

      <View style={styles.card}>
        <Text style={styles.title}>Sign In</Text>

        {/* EMAIL */}
        <View style={styles.inputWrapper}>
          <TextInput
            placeholder="Email"
            placeholderTextColor="#94a3b8"
            style={[styles.input, errors.email && styles.errorBorder]}
            onChangeText={(t) => {
              setEmail(t);
              validate("email", t);
            }}
          />

          {valid.email && (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="lime"
              style={styles.icon}
            />
          )}
        </View>

        {errors.email ? (
          <Text style={styles.error}>{errors.email}</Text>
        ) : null}

        {/* PASSWORD */}
        <View style={styles.inputWrapper}>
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

          {valid.password && (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="lime"
              style={styles.icon}
            />
          )}
        </View>

        {errors.password ? (
          <Text style={styles.error}>{errors.password}</Text>
        ) : null}

        {/* BUTTON */}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={!allValid || loading}
          style={[styles.button, (!allValid || loading) && { opacity: 0.5 }]}
        >
          <LinearGradient
            colors={["#3b82f6", "#2563eb"]}
            style={styles.buttonInner}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.link}>
          Don't have an account?{" "}
          <Text style={styles.linkBlue} onPress={() => router.push("/register")}>
            Sign up
          </Text>
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },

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

  inputWrapper: {
    position: "relative",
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

  icon: {
    position: "absolute",
    right: 10,
    top: 15,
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