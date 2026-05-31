import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const API = "https://security-backend-production-72c2.up.railway.app";

const { width } = Dimensions.get("window");

export default function PhishingScreen() {
  const router = useRouter();

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [confidence, setConfidence] = useState(0);
  const [level, setLevel] = useState("");

  // 🔥 Animations
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const shimmerAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (loading) {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2500,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.4,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.timing(shimmerAnim, {
          toValue: width + 300,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [loading]);

  const handleAnalyze = async () => {

  if (!text.trim()) {
    Alert.alert("Error", "Please enter content");
    return;
  }

  setLoading(true);
  setResult(null);

  try {

    const response = await fetch(
      "https://security-backend-production-72c2.up.railway.app/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
        }),
      }
    );

    const data = await response.json();

    const reply = data.reply || "";

    console.log(reply);

    // 🔴 MALICIOUS
    if (
      reply.includes("HIGH RISK") ||
      reply.includes("HIGH")
    ) {
      setLevel("MALICIOUS");
      setConfidence(91);
    }

    // 🟡 SUSPICIOUS
    else if (
      reply.includes("SUSPICIOUS") ||
      reply.includes("MEDIUM")
    ) {
      setLevel("SUSPICIOUS");
      setConfidence(69);
    }

    // 🟢 SAFE
    else {
      setLevel("SAFE");
      setConfidence(32);
    }

    setResult(reply);

  } catch (error) {

    console.log(error);

    Alert.alert(
      "Error",
      "Failed to analyze content"
    );

  } finally {
    setLoading(false);
  }
};

    
     

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const getColor = () => {
    if (level === "MALICIOUS") return "#FF3B3B";
    if (level === "SUSPICIOUS") return "#FACC15";
    return "#22C55E";
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* BACKGROUND GLOWS */}
      <View style={styles.glow1} />
      <View style={styles.glow2} />
      <View style={styles.glow3} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >

        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color="#00D9FF"
            />
          </TouchableOpacity>

          <View style={{ alignItems: "center" }}>
            <Text style={styles.title}>
              Phishing Detection
            </Text>

            <Text style={styles.subtitle}>
              AI Threat Intelligence Scanner
            </Text>
          </View>

          <View style={styles.headerBtn}>
            <Ionicons
              name="shield-checkmark"
              size={20}
              color="#00D9FF"
            />
          </View>
        </View>

        {/* INPUT CARD */}
        <View style={styles.cardWrapper}>

          {/* SHIMMER */}
          <Animated.View
            style={[
              styles.shimmer,
              {
                transform: [
                  {
                    translateX: shimmerAnim,
                  },
                  {
                    rotate: "20deg",
                  },
                ],
              },
            ]}
          />

          <LinearGradient
            colors={[
              "rgba(15,23,42,0.95)",
              "rgba(2,6,23,0.9)",
            ]}
            style={styles.card}
          >

            <View style={styles.inputHeader}>
              <View style={styles.iconGlow}>
                <Ionicons
                  name="mail-open-outline"
                  size={22}
                  color="#00D9FF"
                />
              </View>

              <Text style={styles.cardTitle}>
                Analyze Suspicious Content
              </Text>
            </View>

            <TextInput
              placeholder="Paste suspicious message, email or URL..."
              placeholderTextColor="#64748B"
              multiline
              value={text}
              onChangeText={setText}
              style={styles.input}
            />

          </LinearGradient>
        </View>

        {/* ANALYZE BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleAnalyze}
        >
          <LinearGradient
            colors={["#00D9FF", "#2563EB", "#00D9FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <Ionicons
              name="scan"
              size={20}
              color="#fff"
            />

            <Text style={styles.buttonText}>
              ANALYZE CONTENT
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* 🔥 RADAR */}
        {loading && (
          <View style={styles.radarWrapper}>

            {/* OUTER GLOW */}
            <Animated.View
              style={[
                styles.outerGlow,
                {
                  opacity: glowAnim,
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            />

            {/* RINGS */}
            <View style={styles.ring1} />
            <View style={styles.ring2} />
            <View style={styles.ring3} />
            <View style={styles.ring4} />

            {/* SCAN LINE */}
            <Animated.View
              style={[
                styles.scanLine,
                {
                  transform: [{ rotate }],
                },
              ]}
            />

            {/* CENTER */}
            <LinearGradient
              colors={[
                "rgba(0,217,255,0.25)",
                "rgba(0,217,255,0.08)",
              ]}
              style={styles.centerCircle}
            >
              <Ionicons
                name="shield"
                size={46}
                color="#00D9FF"
              />
            </LinearGradient>

            <Text style={styles.loadingText}>
              AI is analyzing your content...
            </Text>
          </View>
        )}

        {/* RESULT */}
        {result && !loading && (
          <View style={styles.resultWrapper}>

            <LinearGradient
              colors={[
                "rgba(15,23,42,0.95)",
                "rgba(2,6,23,0.95)",
              ]}
              style={styles.resultCard}
            >

              <Text style={styles.resultTitle}>
                ANALYSIS RESULT
              </Text>

              <View
                style={[
                  styles.alertCircle,
                  {
                    borderColor: getColor(),
                    shadowColor: getColor(),
                  },
                ]}
              >
                <Ionicons
                  name="warning"
                  size={48}
                  color={getColor()}
                />
              </View>

              <Text
                style={[
                  styles.level,
                  {
                    color: getColor(),
                  },
                ]}
              >
                {level}
              </Text>

              <Text style={styles.desc}>
                {result}
              </Text>

              {/* PROGRESS */}
              <View style={styles.progressBg}>
                <LinearGradient
                  colors={[
                    getColor(),
                    "#ffffff",
                  ]}
                  style={[
                    styles.progressFill,
                    {
                      width: `${confidence}%`,
                    },
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.percent,
                  {
                    color: getColor(),
                  },
                ]}
              >
                {confidence}% Threat Confidence
              </Text>

            </LinearGradient>
          </View>
        )}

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

  // BACKGROUND GLOWS
  glow1: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#00D9FF15",
  },

  glow2: {
    position: "absolute",
    bottom: 120,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#2563EB12",
  },

  glow3: {
    position: "absolute",
    top: 300,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#00D9FF10",
  },

  // HEADER
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },

  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#00D9FF40",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(15,23,42,0.7)",
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  subtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 3,
  },

  // CARD
  cardWrapper: {
    overflow: "hidden",
    borderRadius: 28,
    marginBottom: 22,
  },

  shimmer: {
    position: "absolute",
    width: 80,
    height: 400,
    backgroundColor: "rgba(255,255,255,0.08)",
    zIndex: 10,
  },

  card: {
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(0,217,255,0.15)",
    backgroundColor: "rgba(15,23,42,0.8)",
  },

  inputHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  iconGlow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,217,255,0.08)",
    borderWidth: 1,
    borderColor: "#00D9FF40",
    marginRight: 12,
  },

  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  input: {
    color: "#fff",
    minHeight: 140,
    fontSize: 15,
    textAlignVertical: "top",
    lineHeight: 24,
  },

  // BUTTON
  button: {
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    shadowColor: "#00D9FF",
    shadowOpacity: 0.8,
    shadowRadius: 25,
    elevation: 12,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 1,
  },

  // RADAR
  radarWrapper: {
    marginTop: 50,
    alignItems: "center",
    justifyContent: "center",
    height: 320,
  },

  outerGlow: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#00D9FF15",
  },

  ring1: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: "#00D9FF20",
  },

  ring2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "#00D9FF40",
  },

  ring3: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: "#00D9FF70",
  },

  ring4: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "#00D9FF",
  },

  scanLine: {
    position: "absolute",
    width: 260,
    height: 2,
    backgroundColor: "#00D9FF",
    shadowColor: "#00D9FF",
    shadowOpacity: 1,
    shadowRadius: 20,
  },

  centerCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#00D9FF40",
  },

  loadingText: {
    marginTop: 160,
    color: "#94A3B8",
    fontSize: 14,
  },

  // RESULT
  resultWrapper: {
    marginTop: 30,
    overflow: "hidden",
    borderRadius: 28,
  },

  resultCard: {
    borderRadius: 28,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  resultTitle: {
    color: "#00D9FF",
    fontSize: 13,
    letterSpacing: 2,
    marginBottom: 16,
  },

  alertCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowOpacity: 0.9,
    shadowRadius: 20,
  },

  level: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 1,
  },

  desc: {
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
    fontSize: 14,
  },

  progressBg: {
    width: "100%",
    height: 12,
    backgroundColor: "#111827",
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 22,
  },

  progressFill: {
    height: "100%",
    borderRadius: 20,
  },

  percent: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "700",
  },
});