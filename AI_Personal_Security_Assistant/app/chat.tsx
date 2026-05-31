import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";

import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

type Message = {
  id: string;
  text: string | null;
  sender: "user" | "bot";
};

export default function Chat() {
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [recording, setRecording] =
    useState<Audio.Recording | null>(null);

  const flatListRef =
    useRef<FlatList<Message>>(null);

  // 🎤 START RECORDING

  const startRecording = async () => {
    try {
      if (recording) {
        console.log("Already recording");
        return;
      }

      const permission =
        await Audio.requestPermissionsAsync();

      if (!permission.granted) {
        alert("Mic permission denied");
        return;
      }

      console.log("Mic permission granted");

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const newRecording =
        new Audio.Recording();

      await newRecording.prepareToRecordAsync(
        Audio.RecordingOptionsPresets
          .HIGH_QUALITY
      );

      await newRecording.startAsync();

      setRecording(newRecording);

      console.log("Recording started");
    } catch (error) {
      console.log(
        "Recording error:",
        error
      );
    }
  };

  // 🛑 STOP RECORDING

  const stopRecording = async () => {
    try {
      if (!recording) return;

      console.log("Stopping recording...");

      await recording.stopAndUnloadAsync();

      const uri = recording.getURI();

      console.log("Audio URI:", uri);

      setRecording(null);

      await uploadAudio(uri);
    } catch (error) {
      console.log(
        "Stop recording error:",
        error
      );
    }
  };

  // 📤 UPLOAD AUDIO

  const uploadAudio = async (
    uri: string | null
  ) => {
    try {
      if (!uri) return;

      console.log("Uploading audio...");

      const formData = new FormData();

      formData.append("file", {
        uri,
        name: "recording.m4a",
        type: "audio/m4a",
      } as any);

      const response = await fetch(
        "https://security-backend-production-72c2.up.railway.app/speech_to_text",
        {
          method: "POST",
          body: formData,
        }
      );

      const textResponse =
        await response.text();

      const data =
        JSON.parse(textResponse);

      console.log(
        "Speech Result:",
        data
      );

      if (data.text) {
        setInput(data.text);
      } else {
        alert("No speech detected");
      }
    } catch (error) {
      console.log(
        "Upload error:",
        error
      );

      alert("Speech upload failed");
    }
  };

  // 🔐 MIC PERMISSION

  useEffect(() => {
    requestMicPermission();
  }, []);

  const requestMicPermission =
    async () => {
      if (Platform.OS === "android") {
        try {
          const granted =
            await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS
                .RECORD_AUDIO,
              {
                title:
                  "Microphone Permission",
                message:
                  "This app needs access to your microphone",
                buttonNeutral:
                  "Ask Me Later",
                buttonNegative:
                  "Cancel",
                buttonPositive: "OK",
              }
            );

          if (
            granted ===
            PermissionsAndroid.RESULTS
              .GRANTED
          ) {
            console.log(
              "Mic permission granted"
            );
          } else {
            console.log(
              "Mic permission denied"
            );
          }
        } catch (err) {
          console.warn(err);
        }
      }
    };

  // 📩 SEND MESSAGE

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: "user",
    };

    setMessages((prev) => [
      ...prev,
      userMsg,
    ]);

    setInput("");

    try {
      const res = await fetch(
        "https://security-backend-production-72c2.up.railway.app/chat",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            message: input,
          }),
        }
      );

      const data = await res.json();

      const botMsg: Message = {
        id:
          Date.now().toString() +
          "_bot",
        text: data.reply
          ? data.reply
          : "No response",
        sender: "bot",
      };

      setMessages((prev) => [
        ...prev,
        botMsg,
      ]);
    } catch (error) {
      console.log(
        "CHAT ERROR:",
        error
      );

      const errorMsg: Message = {
        id: Date.now().toString(),
        text: "Something went wrong",
        sender: "bot",
      };

      setMessages((prev) => [
        ...prev,
        errorMsg,
      ]);
    }

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({
        animated: true,
      });
    }, 200);
  };

  // 💬 RENDER CHAT

  const renderItem = ({
    item,
  }: {
    item: Message;
  }) => {
    const isUser =
      item.sender === "user";

    return (
      <View
        style={[
          styles.messageRow,
          isUser
            ? styles.right
            : styles.left,
        ]}
      >
        {!isUser && (
          <View style={styles.botIcon}>
            <Ionicons
              name="logo-electron"
              size={16}
              color="#00E5FF"
            />
          </View>
        )}

        {isUser ? (
          <LinearGradient
            colors={[
              "#1E3A8A",
              "#2563EB",
            ]}
            style={styles.userBubble}
          >
            <Text style={styles.text}>
              {item.text}
            </Text>
          </LinearGradient>
        ) : (
          <View style={styles.botBubble}>
            <Text style={styles.text}>
              {item.text
                ? item.text
                : " "}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <TouchableWithoutFeedback
      onPress={Keyboard.dismiss}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior="padding"
        keyboardVerticalOffset={
          Platform.OS === "ios"
            ? 90
            : -220
        }
      >
        <LinearGradient
          colors={[
            "#020617",
            "#020617",
            "#031633",
          ]}
          style={styles.gradient}
        >
          <StatusBar
            style="light"
            backgroundColor="#020617"
          />

          {/* HEADER */}

          <View style={styles.header}>
            <TouchableOpacity
              onPress={() =>
                router.back()
              }
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color="#00E5FF"
              />
            </TouchableOpacity>

            <View>
              <Text style={styles.title}>
                Chat Assistant
              </Text>

              <Text style={styles.online}>
                ● Online
              </Text>
            </View>

            <View
              style={{ width: 24 }}
            />
          </View>

          {/* CENTER */}

          <View style={styles.center}>
            <View
              style={styles.avatarGlow}
            >
              <Ionicons
                name="hardware-chip"
                size={42}
                color="#00E5FF"
              />
            </View>

            <Text style={styles.intro}>
              Hello! I’m your AI
              Security Assistant
            </Text>

            <Text style={styles.sub}>
              How can I help you stay
              safe today?
            </Text>
          </View>

          {/* CHAT LIST */}

          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderItem}
            keyExtractor={(item) =>
              item.id
            }
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 120,
            }}
          />

          {/* INPUT BAR */}

          <View style={styles.inputWrapper}>
            <TouchableOpacity
              style={styles.plus}
            >
              <Ionicons
                name="add"
                size={20}
                color="#00E5FF"
              />
            </TouchableOpacity>

            <TextInput
              placeholder="Type your message..."
              placeholderTextColor="#94A3B8"
              value={input}
              onChangeText={setInput}
              style={styles.input}
            />

            <TouchableOpacity
              onPress={
                recording
                  ? stopRecording
                  : startRecording
              }
              style={styles.circleBtn}
            >
              <Ionicons
                name={
                  recording
                    ? "mic"
                    : "mic-outline"
                }
                size={20}
                color="#fff"
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={sendMessage}
            >
              <LinearGradient
                colors={[
                  "#00E5FF",
                  "#2563EB",
                ]}
                style={styles.send}
              >
                <Ionicons
                  name="send"
                  size={18}
                  color="#fff"
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },

  gradient: {
    flex: 1,
    backgroundColor: "#020617",
  },

  header: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    padding: 20,
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  online: {
    color: "#22C55E",
    fontSize: 12,
  },

  center: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },

  avatarGlow: {
    width: 90,
    height: 90,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: "#00E5FF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#00E5FF",
    shadowOpacity: 0.9,
    shadowRadius: 25,
  },

  intro: {
    color: "#fff",
    fontSize: 16,
    marginTop: 10,
    fontWeight: "600",
  },

  sub: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 5,
  },

  messageRow: {
    flexDirection: "row",
    marginVertical: 6,
    alignItems: "flex-end",
  },

  left: {
    justifyContent: "flex-start",
  },

  right: {
    justifyContent: "flex-end",
  },

  botIcon: {
    marginRight: 6,
    backgroundColor: "#020617",
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#00E5FF",
  },

  botBubble: {
    backgroundColor: "#020617",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    maxWidth: "75%",
  },

  userBubble: {
    padding: 12,
    borderRadius: 14,
    maxWidth: "75%",
  },

  text: {
    color: "#fff",
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginHorizontal: 10,
    marginBottom: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#00E5FF",
    backgroundColor:
      "rgba(2,6,23,0.98)",
  },

  plus: {
    marginRight: 8,
  },

  input: {
    flex: 1,
    color: "#fff",
  },

  send: {
    padding: 10,
    borderRadius: 20,
  },

  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1E3A8A",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 6,
  },
});