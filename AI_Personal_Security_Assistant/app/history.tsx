import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function SOSHistory() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://10.0.2.2:8000/sos-history");
      const data = await res.json();
      setHistory(data);
    } catch (error) {
      console.log("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const openMap = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    Linking.openURL(url);
  };

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 50 }} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚨 SOS History</Text>

      {history.length === 0 ? (
        <Text style={styles.empty}>No history found</Text>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.text}>
                📍 {item.latitude}, {item.longitude}
              </Text>

              <Text style={styles.text}>
                📝 {item.message}
              </Text>

              <Text style={styles.time}>
                ⏰ {new Date(item.time).toLocaleString()}
              </Text>

              <TouchableOpacity
                style={styles.mapBtn}
                onPress={() =>
                  openMap(item.latitude, item.longitude)
                }
              >
                <Text style={styles.mapText}>Open in Maps</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 20,
  },
  title: {
    fontSize: 24,
    color: "#f97316",
    fontWeight: "bold",
    marginBottom: 20,
  },
  empty: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 50,
  },
  card: {
    backgroundColor: "#1e293b",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  text: {
    color: "#fff",
    fontSize: 14,
  },
  time: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 5,
  },
  mapBtn: {
    marginTop: 10,
    backgroundColor: "#f97316",
    padding: 8,
    borderRadius: 8,
  },
  mapText: {
    color: "#fff",
    textAlign: "center",
  },
});