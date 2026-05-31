import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";

import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function LocationHistory() {
  const router = useRouter();

  const [history, setHistory] = useState<any[]>([]);

  // LOAD HISTORY

  const loadHistory = async () => {
    try {
      const saved =
        await AsyncStorage.getItem(
          "location_history"
        );

      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (error) {
      console.log(error);
    }
  };

  // REFRESH WHEN SCREEN OPENS

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  // CLEAR HISTORY

  const clearHistory = async () => {
    Alert.alert(
      "Clear History",
      "Delete all saved locations?",
      [
        {
          text: "Cancel",
        },

        {
          text: "Delete",
          style: "destructive",

          onPress: async () => {
            await AsyncStorage.removeItem(
              "location_history"
            );

            setHistory([]);
          },
        },
      ]
    );
  };

  // RENDER ITEM

  const renderItem = ({
    item,
    index,
  }: any) => (
    <BlurView
      intensity={30}
      tint="dark"
      style={styles.card}
    >
      <View style={styles.row}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="location"
            size={28}
            color="#00BFFF"
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>
            Location #{index + 1}
          </Text>

          <Text style={styles.cardDesc}>
            Latitude:
            {" "}
            {item.latitude.toFixed(5)}
          </Text>

          <Text style={styles.cardDesc}>
            Longitude:
            {" "}
            {item.longitude.toFixed(5)}
          </Text>

          <Text style={styles.time}>
            {item.time}
          </Text>
        </View>
      </View>
    </BlurView>
  );

  return (
    <LinearGradient
      colors={[
        "#020617",
        "#01030D",
        "#000814",
      ]}
      style={styles.container}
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
            size={24}
            color="#00BFFF"
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Location History
        </Text>

        <TouchableOpacity
          style={styles.circleBtn}
          onPress={clearHistory}
        >
          <Ionicons
            name="trash"
            size={22}
            color="#ff4444"
          />
        </TouchableOpacity>
      </View>

      {/* LIST */}

      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="location-outline"
            size={70}
            color="#334155"
          />

          <Text style={styles.emptyText}>
            No Location History
          </Text>
        </View>
      ) : (
        <FlatList
          data={history.reverse()}
          keyExtractor={(_, i) =>
            i.toString()
          }
          renderItem={renderItem}
          showsVerticalScrollIndicator={
            false
          }
        />
      )}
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

  header: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  circleBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      "rgba(0,191,255,0.15)",
    backgroundColor:
      "rgba(255,255,255,0.03)",
  },

  title: {
    color: "#fff",
    fontSize: 25,
    fontWeight: "700",
  },

  card: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor:
      "rgba(0,191,255,0.12)",
    overflow: "hidden",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconCircle: {
    width: 65,
    height: 65,
    borderRadius: 33,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(0,191,255,0.08)",
    marginRight: 16,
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

  time: {
    color: "#00BFFF",
    marginTop: 8,
    fontSize: 12,
    fontWeight: "600",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyText: {
    color: "#64748B",
    fontSize: 18,
    marginTop: 14,
  },
});