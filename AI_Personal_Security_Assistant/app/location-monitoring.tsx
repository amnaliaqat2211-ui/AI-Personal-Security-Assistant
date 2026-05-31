import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";

import {
    Alert,
    Animated,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import MapView, {
    Circle,
    Marker,
} from "react-native-maps";

export default function LocationMonitoring() {
  const router = useRouter();

  const mapRef = useRef<any>(null);

  const [location, setLocation] =
    useState<any>(null);

  const [address, setAddress] =
    useState("Fetching location...");

  const [safeZone, setSafeZone] =
    useState<any>(null);

  const [isSafe, setIsSafe] =
    useState(true);

  const [distance, setDistance] =
    useState<number>(0);

  const [smartAlerts, setSmartAlerts] =
    useState(true);

  const [alertShown, setAlertShown] =
    useState(false);

  // SAFE ZONE RADIUS
  const SAFE_RADIUS = 300;

  // PULSE ANIMATION
  const pulse =
    useRef(new Animated.Value(1))
      .current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.15,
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

    getLiveLocation();

    loadSafeZone();
  }, []);

  // SAFE ZONE CHECK
  useEffect(() => {
    if (!location || !safeZone)
      return;

    const dist =
      calculateDistance(
        location.latitude,
        location.longitude,
        safeZone.latitude,
        safeZone.longitude
      );

    setDistance(dist);

    if (dist > SAFE_RADIUS) {
      setIsSafe(false);

      if (
        smartAlerts &&
        !alertShown
      ) {
        Alert.alert(
          "Safe Zone Alert",
          "You are outside your safe zone."
        );

        setAlertShown(true);
      }
    } else {
      setIsSafe(true);
      setAlertShown(false);
    }
  }, [location, safeZone]);

  // LIVE LOCATION TRACKING
  const getLiveLocation =
    async () => {
      try {
        const { status } =
          await Location.requestForegroundPermissionsAsync();

        if (
          status !== "granted"
        ) {
          Alert.alert(
            "Permission denied"
          );
          return;
        }

        await Location.watchPositionAsync(
          {
            accuracy:
              Location.Accuracy.High,

            timeInterval: 5000,

            distanceInterval: 10,
          },

          async (current) => {
            setLocation(
              current.coords
            );

            const reverse =
              await Location.reverseGeocodeAsync(
                {
                  latitude:
                    current.coords
                      .latitude,

                  longitude:
                    current.coords
                      .longitude,
                }
              );

            if (
              reverse.length > 0
            ) {
              const place =
                reverse[0];

              setAddress(
                `${place.city || ""}, ${
                  place.region || ""
                }`
              );
            }
          }
        );
      } catch (error) {
        console.log(error);

        Alert.alert(
          "Location Error"
        );
      }
    };

  // SAVE SAFE ZONE
  const saveSafeZone =
    async () => {
      try {
        if (!location) return;

        const zone = {
          latitude:
            location.latitude,

          longitude:
            location.longitude,
        };

        await AsyncStorage.setItem(
          "safeZone",
          JSON.stringify(zone)
        );

        setSafeZone(zone);

        Alert.alert(
          "Safe Zone Saved",
          "Your current location is now your safe zone."
        );
      } catch (error) {
        console.log(error);
      }
    };

  // LOAD SAFE ZONE
  const loadSafeZone =
    async () => {
      try {
        const saved =
          await AsyncStorage.getItem(
            "safeZone"
          );

        if (saved) {
          setSafeZone(
            JSON.parse(saved)
          );
        }
      } catch (error) {
        console.log(error);
      }
    };

  // DISTANCE CALCULATION
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371e3;

    const φ1 =
      (lat1 * Math.PI) / 180;

    const φ2 =
      (lat2 * Math.PI) / 180;

    const Δφ =
      ((lat2 - lat1) *
        Math.PI) /
      180;

    const Δλ =
      ((lon2 - lon1) *
        Math.PI) /
      180;

    const a =
      Math.sin(Δφ / 2) *
        Math.sin(Δφ / 2) +
      Math.cos(φ1) *
        Math.cos(φ2) *
        Math.sin(Δλ / 2) *
        Math.sin(Δλ / 2);

    const c =
      2 *
      Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
      );

    return R * c;
  };

  return (
    <LinearGradient
      colors={[
        "#020617",
        "#01030D",
        "#000814",
      ]}
      style={styles.container}
    >
      {/* BLUE GLOW */}
      <View style={styles.blueGlow} />

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
      >
        {/* HEADER */}

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.circleBtn}
            onPress={() =>
              router.back()
            }
          >
            <Ionicons
              name="arrow-back"
              size={26}
              color="#00BFFF"
            />
          </TouchableOpacity>

          <View>
            <Text style={styles.title}>
              Location Monitoring
            </Text>

            <Text
              style={styles.subtitle}
            >
              Real-time safety &
              location monitoring
            </Text>
          </View>

          <View
            style={styles.circleBtn}
          >
            <Ionicons
              name="location"
              size={24}
              color="#00BFFF"
            />
          </View>
        </View>

        {/* CURRENT LOCATION */}

        <BlurView
          intensity={30}
          tint="dark"
          style={styles.card}
        >
          <View style={styles.row}>
            <View
              style={
                styles.iconCircle
              }
            >
              <Ionicons
                name="location"
                size={34}
                color="#00BFFF"
              />
            </View>

            <View
              style={{ flex: 1 }}
            >
              <Text
                style={
                  styles.cardTitle
                }
              >
                Current Location
              </Text>

              <Text
                style={
                  styles.cardDesc
                }
              >
                {address}
              </Text>
            </View>

            <View
              style={
                styles.liveBadge
              }
            >
              <Text
                style={
                  styles.liveText
                }
              >
                Live
              </Text>
            </View>
          </View>
        </BlurView>

        {/* MAP */}

        {location && (
          <BlurView
            intensity={30}
            tint="dark"
            style={styles.mapCard}
          >
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={{
                latitude:
                  location.latitude,

                longitude:
                  location.longitude,

                latitudeDelta:
                  0.01,

                longitudeDelta:
                  0.01,
              }}
              showsUserLocation
            >
              {/* USER LOCATION */}

              <Marker
                coordinate={{
                  latitude:
                    location.latitude,

                  longitude:
                    location.longitude,
                }}
              />

              {/* SAFE ZONE */}

              {safeZone && (
                <Circle
                  center={{
                    latitude:
                      safeZone.latitude,

                    longitude:
                      safeZone.longitude,
                  }}
                  radius={
                    SAFE_RADIUS
                  }
                  strokeColor="#00ff99"
                  fillColor="rgba(0,255,153,0.15)"
                />
              )}
            </MapView>

            {/* LIVE PULSE */}

            <Animated.View
              style={[
                styles.pulseDot,
                {
                  transform: [
                    {
                      scale:
                        pulse,
                    },
                  ],
                },
              ]}
            />
          </BlurView>
        )}

        {/* SAVE SAFE ZONE */}

        <TouchableOpacity
          style={styles.safeButton}
          onPress={
            saveSafeZone
          }
        >
          <Text
            style={
              styles.safeButtonText
            }
          >
            Set Current Location
            as Safe Zone
          </Text>
        </TouchableOpacity>

        {/* SAFE STATUS */}

        <BlurView
          intensity={30}
          tint="dark"
          style={styles.card}
        >
          <View style={styles.row}>
            <View
              style={
                styles.iconCircle
              }
            >
              <Ionicons
                name={
                  isSafe
                    ? "shield-checkmark"
                    : "warning"
                }
                size={30}
                color={
                  isSafe
                    ? "#00ff99"
                    : "#ff4444"
                }
              />
            </View>

            <View
              style={{ flex: 1 }}
            >
              <Text
                style={
                  styles.cardTitle
                }
              >
                Safe Zone Status
              </Text>

              <Text
                style={
                  styles.cardDesc
                }
              >
                {isSafe
                  ? "Inside Safe Zone"
                  : "Outside Safe Zone"}
              </Text>

              <Text
                style={
                  styles.distanceText
                }
              >
                Distance:
                {" "}
                {distance.toFixed(
                  0
                )}
                m
              </Text>
            </View>

            <Ionicons
              name={
                isSafe
                  ? "checkmark-circle"
                  : "close-circle"
              }
              size={32}
              color={
                isSafe
                  ? "#00ff99"
                  : "#ff4444"
              }
            />
          </View>
        </BlurView>

        {/* SMART ALERTS */}

        <BlurView
          intensity={30}
          tint="dark"
          style={styles.card}
        >
          <View style={styles.row}>
            <View
              style={
                styles.iconCircle
              }
            >
              <Ionicons
                name="notifications"
                size={30}
                color="#ff9900"
              />
            </View>

            <View
              style={{ flex: 1 }}
            >
              <Text
                style={
                  styles.cardTitle
                }
              >
                Smart Alerts
              </Text>

              <Text
                style={
                  styles.cardDesc
                }
              >
                Notify when outside
                safe zone
              </Text>
            </View>

            <Switch
              value={smartAlerts}
              onValueChange={
                setSmartAlerts
              }
              thumbColor="#fff"
              trackColor={{
                true: "#00BFFF",
                false: "#444",
              }}
            />
          </View>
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
    paddingHorizontal: 16,
  },

  blueGlow: {
    position: "absolute",
    width: 350,
    height: 350,
    borderRadius: 200,
    backgroundColor:
      "rgba(0,100,255,0.12)",
    top: -100,
    right: -100,
  },

  header: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  circleBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      "rgba(0,191,255,0.2)",
    backgroundColor:
      "rgba(255,255,255,0.03)",
  },

  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    width: 220,
  },

  card: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor:
      "rgba(0,191,255,0.15)",
    overflow: "hidden",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(0,191,255,0.08)",
    marginRight: 14,
  },

  cardTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  cardDesc: {
    color: "#94A3B8",
    marginTop: 4,
    fontSize: 13,
  },

  liveBadge: {
    backgroundColor:
      "rgba(0,255,120,0.15)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
  },

  liveText: {
    color: "#00ff99",
    fontWeight: "700",
    fontSize: 16,
  },

  mapCard: {
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor:
      "rgba(0,191,255,0.15)",
  },

  map: {
    width: "100%",
    height: 320,
  },

  pulseDot: {
    position: "absolute",
    top: "48%",
    left: "48%",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#fff",
  },

  safeButton: {
    backgroundColor: "#0B5CFF",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 16,
  },

  safeButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  distanceText: {
    color: "#00BFFF",
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
  },
});