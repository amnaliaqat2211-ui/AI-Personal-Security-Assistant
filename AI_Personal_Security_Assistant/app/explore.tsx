import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";

import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

export default function Explore() {
  const router = useRouter();

  const [username, setUsername] =
    useState("User");

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const savedUsername =
        await AsyncStorage.getItem(
          "username"
        );

      if (savedUsername) {
        setUsername(savedUsername);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const Card = ({
    title,
    subtitle,
    icon,
    color,
    route,
  }: {
    title: string;
    subtitle: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    route?: string;
  }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.cardWrapper}
      onPress={() => {
        if (route)
          router.push(route as any);
      }}
    >
      <View
        style={[
          styles.glow,
          { shadowColor: color },
        ]}
      />

      <View style={styles.card}>
        <View
          style={[
            styles.iconCircle,
            { borderColor: color },
          ]}
        >
          <Ionicons
            name={icon}
            size={30}
            color={color}
          />
        </View>

        <Text style={styles.title}>
          {title}
        </Text>

        <Text style={styles.sub}>
          {subtitle}
        </Text>

        <View style={styles.arrow}>
          <Ionicons
            name="chevron-forward"
            size={16}
            color="#fff"
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.s1} />
      <View style={styles.s2} />
      <View style={styles.s3} />

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={{
          paddingBottom: 100,
        }}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.hello}>
              Hello,{" "}
              <Text
                style={{
                  color: "#00D9FF",
                }}
              >
                {username}
              </Text>
            </Text>

            <Text
              style={styles.subHeader}
            >
              AI Personal Security
              Assistant
            </Text>

            <View style={styles.line} />
          </View>

          {/* PROFILE BUTTON */}

          <TouchableOpacity
            style={styles.profile}
            onPress={() =>
              router.push("/profile")
            }
          >
            <Ionicons
              name="person"
              size={28}
              color="#00D9FF"
            />
          </TouchableOpacity>
        </View>

        {/* STATUS CARD */}

        <View style={styles.status}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flex: 1,
            }}
          >
            <Ionicons
              name="shield-checkmark"
              size={26}
              color="#00D9FF"
            />

            <View
              style={{
                marginLeft: 10,
                flex: 1,
              }}
            >
              <Text
                style={
                  styles.statusTitle
                }
              >
                You Are Protected
              </Text>

              <Text
                style={
                  styles.statusText
                }
              >
                All systems are active
                and working properly.
              </Text>
            </View>
          </View>

          <View style={styles.active}>
            <Text
              style={{
                color: "#00FF94",
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              ● Active
            </Text>
          </View>
        </View>

        {/* GRID */}

        <View style={styles.grid}>
          <Card
            title="Chat Assistant"
            subtitle="Ask security questions"
            icon="chatbubble"
            color="#00D9FF"
            route="/chat"
          />

          <Card
            title="Phishing Detection"
            subtitle="Analyze messages"
            icon="shield-checkmark"
            color="#B06CFF"
            route="/phishing detection"
          />

          <Card
            title="URL Scanner"
            subtitle="Scan links & attachments"
            icon="link"
            color="#00D9FF"
            route="/scanner"
          />

          <Card
            title="SOS Emergency"
            subtitle="Send instant alert"
            icon="alert-circle"
            color="#FF4D4D"
            route="/sos"
          />

          <Card
            title="Location Monitoring"
            subtitle="Track & stay safe"
            icon="location"
            color="#00FF94"
            route="/location-monitoring"
          />

          <Card
            title="Profile Settings"
            subtitle="Manage your account"
            icon="settings"
            color="#FFB300"
            route="/profile-settings"
          />
        </View>
      </ScrollView>

      {/* NAVIGATION BAR */}

      <View style={styles.nav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            router.push("/explore")
          }
        >
          <Ionicons
            name="home"
            size={22}
            color="#00D9FF"
          />

          <Text style={styles.activeNavText}>
            Dashboard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            router.push("/chat")
          }
        >
          <Ionicons
            name="chatbubble"
            size={22}
            color="#7f8c9a"
          />

          <Text style={styles.navText}>
            Chat
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            router.push("/scanner")
          }
        >
          <Ionicons
            name="shield-checkmark"
            size={22}
            color="#7f8c9a"
          />

          <Text style={styles.navText}>
            Scan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            router.push("/sos")
          }
        >
          <Ionicons
            name="call"
            size={22}
            color="#7f8c9a"
          />

          <Text style={styles.navText}>
            SOS
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            router.push("/profile")
          }
        >
          <Ionicons
            name="person"
            size={22}
            color="#7f8c9a"
          />

          <Text style={styles.navText}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#030F2A",
    paddingTop: 50,
  },

  header: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    paddingHorizontal: 20,
    alignItems: "center",
  },

  hello: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
  },

  subHeader: {
    color: "#9aa4b2",
    marginTop: 4,
  },

  line: {
    width: 40,
    height: 3,
    backgroundColor: "#00D9FF",
    borderRadius: 5,
    marginTop: 8,
  },

  profile: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: "#00D9FF",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#061C3A",
    shadowColor: "#00D9FF",
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  },

  status: {
    margin: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "#071A35",
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  statusTitle: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  statusText: {
    color: "#9aa4b2",
    fontSize: 12,
    marginTop: 2,
  },

  active: {
    backgroundColor: "#022",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent:
      "space-between",
    paddingHorizontal: 16,
  },

  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: 16,
  },

  glow: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 18,
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 10,
  },

  card: {
    backgroundColor: "#071A35",
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: "center",
  },

  iconCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  title: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
  },

  sub: {
    color: "#9aa4b2",
    fontSize: 11,
    marginTop: 3,
    textAlign: "center",
  },

  arrow: {
    position: "absolute",
    right: 10,
    bottom: 10,
    backgroundColor: "#1c2533",
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  nav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent:
      "space-around",
    backgroundColor: "#071A35",
    paddingVertical: 12,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  navItem: {
    alignItems: "center",
  },

  navText: {
    fontSize: 11,
    color: "#7f8c9a",
    marginTop: 2,
  },

  activeNavText: {
    fontSize: 11,
    color: "#00D9FF",
    marginTop: 2,
  },

  s1: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#00D9FF15",
    top: -60,
    right: -80,
  },

  s2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#00D9FF10",
    bottom: 150,
    left: -60,
  },

  s3: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#00D9FF08",
    bottom: 0,
    right: -50,
  },
});