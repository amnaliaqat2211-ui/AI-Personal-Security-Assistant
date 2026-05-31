import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableWithoutFeedback
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function Splash() {
  const router = useRouter();

  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0.3)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;
  const float3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0.3,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Different floating motions (natural feel)
    Animated.loop(
      Animated.sequence([
        Animated.timing(float1, {
          toValue: -20,
          duration: 2600,
          useNativeDriver: true,
        }),
        Animated.timing(float1, {
          toValue: 0,
          duration: 2600,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float2, {
          toValue: -15,
          duration: 3200,
          useNativeDriver: true,
        }),
        Animated.timing(float2, {
          toValue: 0,
          duration: 3200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float3, {
          toValue: -10,
          duration: 2800,
          useNativeDriver: true,
        }),
        Animated.timing(float3, {
          toValue: 0,
          duration: 2800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start(() => {
      router.replace("/login");
    });
  };

  return (
    <TouchableWithoutFeedback
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={{ flex: 1, transform: [{ scale: pressScale }] }}>
        <LinearGradient
          colors={["#020617", "#020617", "#0a0f2c"]}
          style={styles.container}
        >
          {/* 🔵 PERFECTLY POSITIONED BUBBLES */}

          {/* Top right (far from icon) */}
          <Animated.View
            style={[
              styles.bubbleLarge,
              {
                top: height * 0.08,
                right: -width * 0.2,
                transform: [{ translateY: float1 }],
              },
            ]}
          />

          {/* Bottom left (depth effect) */}
          <Animated.View
            style={[
              styles.bubbleXL,
              {
                bottom: height * 0.08,
                left: -width * 0.25,
                transform: [{ translateY: float2 }],
              },
            ]}
          />

          {/* Mid right (NOT under icon anymore) */}
          <Animated.View
            style={[
              styles.bubbleSmall,
              {
                top: height * 0.7,
                right: width * 0.1,
                transform: [{ translateY: float3 }],
              },
            ]}
          />

          {/* ✨ GLOW */}
          <Animated.View
            style={[
              styles.glow,
              {
                opacity: glow,
                transform: [{ scale }],
              },
            ]}
          />

          {/* 🛡️ ICON */}
          <Animated.Text
            style={[
              styles.icon,
              {
                opacity,
                transform: [{ scale }],
              },
            ]}
          >
            🛡️
          </Animated.Text>

          {/* TITLE */}
          <Animated.View style={{ opacity }}>
            <Text style={styles.title}>AI Personal</Text>
            <Text style={styles.title}>Security Assistant</Text>
          </Animated.View>

          {/* TAP TEXT */}
          <Text style={styles.tapText}>
            Tap anywhere to continue
          </Text>
        </LinearGradient>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  icon: {
    fontSize: 100,
    marginBottom: 20,
  },

  title: {
    color: "#ffffff",
    fontSize: 24,
    textAlign: "center",
    letterSpacing: 0.5,
  },

  tapText: {
    position: "absolute",
    bottom: 60,
    color: "#94a3b8",
    fontSize: 14,
    opacity: 0.8,
  },

  glow: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: "rgba(59,130,246,0.25)",
  },

  // 🎯 PERFECT BUBBLE SYSTEM
  bubbleLarge: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 100,
    backgroundColor: "rgba(59,130,246,0.12)",
  },

  bubbleXL: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 140,
    backgroundColor: "rgba(59,130,246,0.15)",
  },

  bubbleSmall: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 70,
    backgroundColor: "rgba(59,130,246,0.08)",
  },
});