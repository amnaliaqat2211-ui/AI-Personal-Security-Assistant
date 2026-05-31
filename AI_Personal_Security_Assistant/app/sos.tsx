import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio } from "expo-av";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Vibration } from "react-native";

import {
  Alert,
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import MapView, { Marker } from "react-native-maps";

const { width } = Dimensions.get("window");

const API =
  "https://security-backend-production-72c2.up.railway.app";

export default function SOSScreen() {
  const router = useRouter();

  const [coords, setCoords] =
    useState<any>(null);

  const [contacts, setContacts] =
    useState<any[]>([]);

  const [recording, setRecording] =
    useState<any>(null);

  const [isListening, setIsListening] =
    useState(false);
  const [sosMessage, setSosMessage] =
  useState("");

const [soundEnabled,
  setSoundEnabled] =
  useState(true);

const [vibrationEnabled,
  setVibrationEnabled] =
  useState(true);
  useEffect(() => {
  loadSosSettings();
}, []);

const loadSosSettings = async () => {
  try {

    const savedData =
      await AsyncStorage.getItem(
        "sos_settings"
      );

    if (savedData) {

      const parsed =
        JSON.parse(savedData);

      setSosMessage(
        parsed.sosMessage
      );

      setSoundEnabled(
        parsed.soundEnabled
      );

      setVibrationEnabled(
        parsed.vibrationEnabled
      );
    }

  } catch (error) {

    console.log(
      "LOAD SOS SETTINGS ERROR:",
      error
    );

  }
};

  // 🔥 ANIMATIONS

  const pulse =
    useRef(new Animated.Value(1))
      .current;

  const rotate =
    useRef(new Animated.Value(0))
      .current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),

        Animated.timing(pulse, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 12000,
        useNativeDriver: true,
      })
    ).start();

    getLocation();

    fetchContacts();
  }, []);

  const rotateInterpolate =
    rotate.interpolate({
      inputRange: [0, 1],
      outputRange: [
        "0deg",
        "360deg",
      ],
    });

  // 📍 LOCATION

  const getLocation = async () => {
    const { status } =
      await Location.requestForegroundPermissionsAsync();

    if (status !== "granted")
      return;

    const loc =
      await Location.getCurrentPositionAsync(
        {}
      );

    setCoords(loc.coords);
  };

  // 👥 CONTACTS

  const fetchContacts = async () => {
    try {
      const token =
        await AsyncStorage.getItem(
          "token"
        );

      const res = await fetch(
        `${API}/contacts`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      setContacts(data.contacts || []);
    } catch (error) {
      console.log(error);
    }
  };

  // 🚨 SOS FUNCTION

  const triggerSOS = async () => {
  try {
    const email =
      await AsyncStorage.getItem(
        "email"
      );
      if (vibrationEnabled) {
  Vibration.vibrate();
}

    if (!coords) {
      Alert.alert(
        "Location not found"
      );
      return;
    }

    const response = await fetch(
      `${API}/sos`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          latitude:
            coords.latitude,

          longitude:
            coords.longitude,

          message:
            sosMessage,

          email: email,
        }),
      }
    );

    const data =
      await response.json();

    console.log(data);

    if (
      data.status ===
      "SOS sent to all contacts"
    ) {
      Alert.alert(
        "SOS Sent Successfully"
      );
    } else {
      Alert.alert(
        "Failed",
        JSON.stringify(data)
      );
    }
  } catch (error) {
    console.log(error);

    Alert.alert(
      "Error sending SOS"
    );
  }
};


  // 🎤 START LISTENING

  const startListening =
  async () => {

    // ✅ prevent multiple recordings

    if (isListening || recording) {
      return;
    }

    try {

      setIsListening(true);

      const permission =
        await Audio.requestPermissionsAsync();

      if (!permission.granted) {

        Alert.alert(
          "Microphone permission denied"
        );

        setIsListening(false);

        return;
      }

      // ✅ reset audio

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const newRecording =
        new Audio.Recording();

      // ✅ prepare

      await newRecording.prepareToRecordAsync(
        Audio.RecordingOptionsPresets
          .HIGH_QUALITY
      );

      setRecording(newRecording);

      // ✅ start

      await newRecording.startAsync();

      console.log(
        "Recording started"
      );

      // ✅ auto stop after 4 sec

      setTimeout(async () => {

        try {

          await newRecording.stopAndUnloadAsync();

          const uri =
            newRecording.getURI();

          console.log(
            "Audio URI:",
            uri
          );

          setRecording(null);

          setIsListening(false);

          if (!uri) {
            Alert.alert(
              "Audio not recorded"
            );

            return;
          }

          const formData =
            new FormData();

          formData.append(
            "audio",
            {
              uri,
              name: "voice.m4a",
              type: "audio/m4a",
            } as any
          );

          const response =
            await fetch(
              `${API}/voice-trigger`,
              {
                method: "POST",
                body: formData,
                headers: {
                  "Content-Type":
                    "multipart/form-data",
                },
              }
            );

          const data =
            await response.json();

          console.log(
            "VOICE API:",
            data
          );

          // ✅ IMPORTANT

          const transcript =
            data.text ||
            data.transcript ||
            "";

          console.log(
            "Transcript:",
            transcript
          );

          if (
            transcript
              .toLowerCase()
              .includes(
                "help me now"
              )
          ) {

            triggerSOS();

          } else {

            Alert.alert(
              "Voice phrase not detected"
            );
          }

        } catch (error) {

          console.log(error);

          setRecording(null);

          setIsListening(false);
        }

      }, 4000);

    } catch (error) {

      console.log(error);

      setRecording(null);

      setIsListening(false);
    }
  };
        

  // 🛑 STOP LISTENING

  const stopListening =
    async (rec: any) => {
      try {
        await rec.stopAndUnloadAsync();

        const uri =
          rec.getURI();

        setRecording(null);

        setIsListening(false);

        if (!uri) return;

        const formData =
          new FormData();

        formData.append(
          "audio",
          {
            uri,
            name: "voice.m4a",
            type: "audio/m4a",
          } as any
        );

        const response =
          await fetch(
            `${API}/voice-trigger`,
            {
              method: "POST",
              body: formData,
              headers: {
                "Content-Type":
                  "multipart/form-data",
              },
            }
          );

        const data =
          await response.json();

        console.log(
          "Transcript:",
          data.text
        );

        const emergencyPhrases = [
  "help me now",
  "save me",
  "emergency",
  "i need help",
  "call police",
  "danger",
  "sos",
  "help",
];

const lowerText =
  data.text?.toLowerCase() || "";

const matched =
  emergencyPhrases.some(
    (phrase) =>
      lowerText.includes(phrase)
  );

if (matched) {
  triggerSOS();
} else {
  Alert.alert(
    "Voice not detected"
  );
}

      } catch (error) {
        console.log(error);

        setIsListening(false);
      }
    };

  return (
    <LinearGradient
      colors={[
        "#01030D",
        "#020617",
        "#000814",
      ]}
      style={styles.container}
    >
      {/* BACKGROUND GLOW */}

      <View
        style={styles.blueGlow}
      />

      <View
        style={styles.redGlow}
      />

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          paddingBottom: 20,
        }}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() =>
              router.back()
            }
          >
            <Ionicons
              name="chevron-back"
              size={28}
              color="#00E5FF"
            />
          </TouchableOpacity>

          <View>
            <Text style={styles.title}>
              SOS & Emergency
            </Text>

            <Text
              style={styles.subtitle}
            >
              Help is one tap away
            </Text>
          </View>

          <TouchableOpacity
            style={styles.headerBtn}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={24}
              color="#00E5FF"
            />
          </TouchableOpacity>
        </View>

        {/* MAIN CARD */}

        <BlurView
          intensity={30}
          tint="dark"
          style={styles.mainCard}
        >
          {/* SOS */}

          <View
            style={styles.sosContainer}
          >
            <Animated.View
              style={[
                styles.outerRing,
                {
                  transform: [
                    {
                      rotate:
                        rotateInterpolate,
                    },
                  ],
                },
              ]}
            />

            <Animated.View
              style={[
                styles.middleRing,
                {
                  transform: [
                    { scale: pulse },
                  ],
                },
              ]}
            />

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={triggerSOS}
            >
              <LinearGradient
                colors={[
                  "#ff003c",
                  "#ff3366",
                ]}
                style={
                  styles.sosButton
                }
              >
                <Text
                  style={
                    styles.sosText
                  }
                >
                  SOS
                </Text>

                <Text
                  style={
                    styles.sosSub
                  }
                >
                  PRESS & HOLD
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <Text style={styles.info}>
            Press and hold the
            button for 3 seconds to
            activate SOS
          </Text>

          {/* DIVIDER */}

          <View
            style={styles.dividerRow}
          >
            <View
              style={styles.line}
            />

            <View
              style={styles.orBox}
            >
              <Text
                style={styles.orText}
              >
                OR
              </Text>
            </View>

            <View
              style={styles.line}
            />
          </View>

          {/* VOICE CARD */}

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={startListening}
          >
            <BlurView
              intensity={40}
              tint="dark"
              style={styles.voiceCard}
            >
              <View
                style={
                  styles.voiceCircle
                }
              >
                <View
                  style={
                    styles.voiceInner
                  }
                >
                  <Ionicons
                    name="mic"
                    size={34}
                    color="#fff"
                  />
                </View>
              </View>

              <View
                style={{ flex: 1 }}
              >
                <Text
                  style={
                    styles.voiceTitle
                  }
                >
                  VOICE TRIGGER
                </Text>

                <Text
                  style={
                    styles.voiceDesc
                  }
                >
                  Say the trigger
                  phrase to activate
                  SOS
                </Text>

                <Text
                  style={
                    styles.triggerText
                  }
                >
                  {isListening
                    ? "Listening..."
                    : '"Help me now"'}
                </Text>
              </View>
            </BlurView>
          </TouchableOpacity>

          {/* LOCATION */}

          {coords && (
            <BlurView
              intensity={40}
              tint="dark"
              style={styles.locationCard}
            >
              <View
                style={
                  styles.locationHeader
                }
              >
                <Ionicons
                  name="location"
                  size={20}
                  color="#0ea5ff"
                />

                <Text
                  style={
                    styles.locationTitle
                  }
                >
                  CURRENT LOCATION
                </Text>
              </View>

              <View
                style={
                  styles.locationRow
                }
              >
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude:
                      coords.latitude,

                    longitude:
                      coords.longitude,

                    latitudeDelta:
                      0.01,

                    longitudeDelta:
                      0.01,
                  }}
                >
                  <Marker
                    coordinate={{
                      latitude:
                        coords.latitude,

                      longitude:
                        coords.longitude,
                    }}
                  />
                </MapView>

                <View
                  style={{
                    flex: 1,
                    marginLeft: 12,
                  }}
                >
                  <Text
                    style={
                      styles.locationText
                    }
                  >
                    Your current
                    location
                  </Text>

                  <Text
                    style={
                      styles.coordText
                    }
                  >
                    {coords.latitude.toFixed(
                      4
                    )}
                    ° N
                  </Text>

                  <Text
                    style={
                      styles.coordText
                    }
                  >
                    {coords.longitude.toFixed(
                      4
                    )}
                    ° E
                  </Text>

                  <View
                    style={
                      styles.badge
                    }
                  >
                    <Ionicons
                      name="locate"
                      size={14}
                      color="#00e5ff"
                    />

                    <Text
                      style={
                        styles.badgeText
                      }
                    >
                      Accuracy: 10m
                    </Text>
                  </View>
                </View>
              </View>
            </BlurView>
          )}
        </BlurView>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#01030D",
    paddingTop: 55,
    paddingHorizontal: 14,
  },

  blueGlow: {
    position: "absolute",
    width: 350,
    height: 350,
    backgroundColor:
      "rgba(0,150,255,0.15)",
    borderRadius: 200,
    top: -120,
    right: -120,
  },

  redGlow: {
    position: "absolute",
    width: 300,
    height: 300,
    backgroundColor:
      "rgba(255,0,80,0.10)",
    borderRadius: 200,
    bottom: -100,
    left: -100,
  },

  header: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  headerBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(0,229,255,0.04)",
  },

  title: {
    color: "#fff",
    fontSize: 21,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 3,
    fontSize: 13,
  },

  mainCard: {
    borderRadius: 28,
    padding: 16,
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.12)",
    backgroundColor:
      "rgba(255,255,255,0.02)",
    overflow: "hidden",
  },

  sosContainer: {
    height: 250,
    justifyContent: "center",
    alignItems: "center",
  },

  outerRing: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.10)",
  },

  middleRing: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor:
      "rgba(255,0,60,0.20)",
  },

  sosButton: {
    width: 145,
    height: 145,
    borderRadius: 72,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#ff003c",
    shadowOpacity: 0.8,
    shadowRadius: 25,
    elevation: 12,
  },

  sosText: {
    color: "#fff",
    fontSize: 42,
    fontWeight: "800",
  },

  sosSub: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },

  info: {
    color: "#cbd5e1",
    textAlign: "center",
    fontSize: 14,
    marginTop: -10,
    marginBottom: 14,
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor:
      "rgba(255,255,255,0.08)",
  },

  orBox: {
    paddingHorizontal: 14,
  },

  orText: {
    color: "#94A3B8",
    fontWeight: "700",
  },

  voiceCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.12)",
    marginBottom: 14,
    overflow: "hidden",
  },

  voiceCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },

  voiceInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#1747ff",
    justifyContent: "center",
    alignItems: "center",
  },

  voiceTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  voiceDesc: {
    color: "#94A3B8",
    marginTop: 4,
    fontSize: 12,
  },

  triggerText: {
    color: "#00aaff",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 5,
  },

  locationCard: {
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.12)",
    marginBottom: 14,
    overflow: "hidden",
  },

  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  locationTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  map: {
    width: width * 0.32,
    height: 100,
    borderRadius: 16,
  },

  locationText: {
    color: "#fff",
    fontSize: 13,
    marginBottom: 5,
  },

  coordText: {
    color: "#00aaff",
    fontSize: 16,
    fontWeight: "700",
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      "rgba(0,229,255,0.18)",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 8,
    alignSelf: "flex-start",
  },

  badgeText: {
    color: "#fff",
    marginLeft: 5,
    fontSize: 12,
  },
});