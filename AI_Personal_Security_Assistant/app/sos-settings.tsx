// 📂 app/sos-settings.tsx

import { useEffect, useState } from "react";

import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  ArrowLeft,
  Bell,
  ShieldAlert,

  Volume2,
} from "lucide-react-native";

import { useRouter } from "expo-router";

export default function SosSettings() {

  const router = useRouter();

  const [sosMessage, setSosMessage] =
    useState(
      "🚨 EMERGENCY! I need help immediately. Please track my live location and contact me immediately."
    );

  const [soundEnabled, setSoundEnabled] =
    useState(true);

  const [
    vibrationEnabled,
    setVibrationEnabled,
  ] = useState(true);

 

  const [loading, setLoading] =
    useState(true);

  // ✅ LOAD SETTINGS

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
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
        "LOAD SETTINGS ERROR:",
        error
      );

    } finally {

      setLoading(false);

    }
  };

  // ✅ SAVE SETTINGS

  const saveSettings = async () => {

    try {

      const data = {
        sosMessage,
        soundEnabled,
        vibrationEnabled,
        
      };

      await AsyncStorage.setItem(
        "sos_settings",
        JSON.stringify(data)
      );

      Alert.alert(
        "Success",
        "SOS settings saved successfully"
      );

    } catch (error) {

      console.log(
        "SAVE SETTINGS ERROR:",
        error
      );

      Alert.alert(
        "Error",
        "Failed to save settings"
      );

    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          {
            justifyContent:
              "center",
            alignItems: "center",
          },
        ]}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 18,
          }}
        >
          Loading...
        </Text>
      </View>
    );
  }

  return (

    <View style={styles.container}>

      <StatusBar
        barStyle="light-content"
      />

      {/* BACKGROUND */}

      <LinearGradient
        colors={[
          "#020412",
          "#040B25",
          "#020412",
        ]}
        style={
          StyleSheet.absoluteFillObject
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          paddingBottom: 50,
        }}
      >

        {/* HEADER */}

        <View style={styles.header}>

          <TouchableOpacity
            style={styles.backBtn}
            onPress={() =>
              router.back()
            }
          >
            <ArrowLeft
              color="#00D9FF"
              size={24}
            />
          </TouchableOpacity>

          <Text style={styles.title}>
            SOS Preferences
          </Text>

        </View>

        {/* MESSAGE CARD */}

        <LinearGradient
          colors={[
            "rgba(255,0,90,0.15)",
            "rgba(0,0,0,0.25)",
          ]}
          style={styles.card}
        >

          <View style={styles.cardTop}>

            <View
              style={styles.iconCircle}
            >
              <ShieldAlert
                color="#FF3B6B"
                size={26}
              />
            </View>

            <Text
              style={styles.cardTitle}
            >
              SOS Message
            </Text>

          </View>

          <Text
            style={styles.cardSub}
          >
            Customize your
            emergency message
          </Text>

          <TextInput
            multiline
            value={sosMessage}
            onChangeText={
              setSosMessage
            }
            placeholder="Enter SOS message..."
            placeholderTextColor="#777"
            style={styles.input}
          />

        </LinearGradient>

        {/* SOUND */}

        <LinearGradient
          colors={[
            "rgba(0,217,255,0.12)",
            "rgba(0,0,0,0.25)",
          ]}
          style={styles.settingCard}
        >

          <View style={styles.row}>

            <View
              style={styles.leftRow}
            >

              <View
                style={styles.smallIcon}
              >
                <Volume2
                  color="#00D9FF"
                  size={22}
                />
              </View>

              <View>

                <Text
                  style={
                    styles.settingTitle
                  }
                >
                  Alarm Sound
                </Text>

                <Text
                  style={
                    styles.settingSub
                  }
                >
                  Play emergency
                  alarm sound
                </Text>

              </View>

            </View>

            <Switch
              value={soundEnabled}
              onValueChange={
                setSoundEnabled
              }
              thumbColor="#FFFFFF"
              trackColor={{
                false: "#555",
                true: "#00D9FF",
              }}
            />

          </View>

        </LinearGradient>

        {/* VIBRATION */}

        <LinearGradient
          colors={[
            "rgba(180,0,255,0.12)",
            "rgba(0,0,0,0.25)",
          ]}
          style={styles.settingCard}
        >

          <View style={styles.row}>

            <View
              style={styles.leftRow}
            >

              <View
                style={styles.smallIcon}
              >
                <Bell
                  color="#C05CFF"
                  size={22}
                />
              </View>

              <View>

                <Text
                  style={
                    styles.settingTitle
                  }
                >
                  Vibration
                </Text>

                <Text
                  style={
                    styles.settingSub
                  }
                >
                  Vibrate during
                  SOS alert
                </Text>

              </View>

            </View>

            <Switch
              value={
                vibrationEnabled
              }
              onValueChange={
                setVibrationEnabled
              }
              thumbColor="#FFFFFF"
              trackColor={{
                false: "#555",
                true: "#C05CFF",
              }}
            />

          </View>

        </LinearGradient>

       
              


        {/* SAVE BUTTON */}

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={saveSettings}
        >

          <LinearGradient
            colors={[
              "#00D9FF",
              "#007BFF",
            ]}
            style={
              styles.saveGradient
            }
          >

            <Text
              style={styles.saveText}
            >
              Save Settings
            </Text>

          </LinearGradient>

        </TouchableOpacity>

      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#020412",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 70,
    paddingHorizontal: 20,
    marginBottom: 30,
  },

  backBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      "rgba(0,217,255,0.3)",
    backgroundColor:
      "rgba(255,255,255,0.04)",
    marginRight: 16,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
  },

  card: {
    marginHorizontal: 20,
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor:
      "rgba(255,255,255,0.08)",
    marginBottom: 22,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      "rgba(255,59,107,0.4)",
    marginRight: 14,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },

  cardSub: {
    color: "#9EA7C7",
    marginBottom: 18,
    fontSize: 16,
  },

  input: {
    minHeight: 140,
    borderRadius: 22,
    backgroundColor:
      "rgba(255,255,255,0.05)",
    padding: 18,
    color: "#FFFFFF",
    fontSize: 16,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor:
      "rgba(255,255,255,0.08)",
  },

  settingCard: {
    marginHorizontal: 20,
    marginBottom: 18,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor:
      "rgba(255,255,255,0.08)",
  },

  row: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  smallIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(255,255,255,0.05)",
    marginRight: 14,
  },

  settingTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  settingSub: {
    color: "#9EA7C7",
    marginTop: 4,
    fontSize: 14,
  },

  saveBtn: {
    marginHorizontal: 20,
    marginTop: 30,
  },

  saveGradient: {
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: "center",
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

});