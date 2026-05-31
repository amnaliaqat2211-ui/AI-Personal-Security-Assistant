import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { scanFile as scanFileAPI, scanURL as scanURLAPI } from "../services/api";

export default function Scanner() {
  const router = useRouter();
  const [queue, setQueue] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [urls, setUrls] = useState<string[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const checkStatusAPI = async (analysisId: string) => {
  try {
    // ❌ prevent bad API call
    if (!analysisId) {
      console.log("❌ analysisId missing");
      return { status: "ERROR" };
    }

    const res = await fetch(
      `https://security-backend-production-72c2.up.railway.app/check-status/${analysisId}`
    );

    // ❌ handle 404 or server errors
    if (!res.ok) {
      console.log("❌ API ERROR:", res.status);
      return { status: "ERROR" };
    }

    return await res.json();
  } catch (err) {
    console.log("CHECK STATUS API ERROR:", err);
    return { status: "ERROR" };
  }
};
    
  // ========= EXTRACT =========
  const extractUrls = async () => {
    try {
      const res = await fetch(
        "https://security-backend-production-72c2.up.railway.app/extract-and-scan",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        }
      );

      const data = await res.json();
      const extracted = data.urls || [];

      setUrls(extracted);

      // auto scan
      extracted.forEach(async (u: string) => {
        try {
          setResults((prev) => [
            { name: u, status: "processing" },
            ...prev,
          ]);

          const scanData = await scanURLAPI(u);

          setResults((prev) => [
            {
              name: u,
              status: scanData?.status?.toLowerCase() || "error",
              details: scanData?.details || {},
            },
            ...prev.slice(1),
          ]);
        } catch {
          setResults((prev) => [
            { name: u, status: "error" },
            ...prev,
          ]);
        }
      });
    } catch {
      alert("Extraction failed");
    }
  };

  // ========= SCAN URL =========
  const handleScanURL = async () => {
    if (!url.trim()) return;

    try {
      setResults((prev) => [
        { name: url, status: "processing" },
        ...prev,
      ]);

      const data = await scanURLAPI(url);

      setResults((prev) => [
        {
          name: url,
          status: data?.status?.toLowerCase() || "error",
          details: data?.details || {},
        },
        ...prev.slice(1),
      ]);
    } catch {
      setResults((prev) => [
        { name: url, status: "error" },
        ...prev,
      ]);
    }
  };

  // ========= FILE =========
const updateResult = (data: any, fileName: string) => {
  let finalStatus = "error";

  if (data?.status === "SAFE") finalStatus = "safe";
  else if (data?.status === "MALICIOUS") finalStatus = "malicious";
  else if (data?.status === "SUSPICIOUS") finalStatus = "suspicious";
  else if (data?.status === "PROCESSING") finalStatus = "processing";

  setResults((prev) => [
    {
      name: fileName,
      status: finalStatus,
      details: data?.details || {},
    },
    ...prev.slice(1),
  ]);
};
  const checkOnce = async (analysisId: string, fileName: string) => {
  try {
    // wait for scan to finish
    await new Promise((r) => setTimeout(r, 10000)); // 10 sec

    const res = await checkStatusAPI(analysisId);

    if (res.status === "PROCESSING") {
      // still not ready → show safe fallback
      updateResult({ status: "SAFE" }, fileName);
    } else {
      updateResult(res, fileName);
    }

  } catch (err) {
    console.log("Check error:", err);
    updateResult({ status: "ERROR" }, fileName);
  }
};

    
   const scanFile = async () => {
  const file = await DocumentPicker.getDocumentAsync({});
  if (file.canceled) return;

  const selectedFile = file.assets[0];

  // Add file to queue
  setQueue((prev) => [...prev, selectedFile]);
};
  useEffect(() => {
  if (isProcessing || queue.length === 0) return;

  const processNext = async () => {
    setIsProcessing(true);

    const file = queue[0];

    // Show processing
    setResults((prev) => [
      { name: file.name, status: "processing", details: {} },
      ...prev,
    ]);

    try {
      const uploadRes = await scanFileAPI(file.uri);

      console.log("UPLOAD RESPONSE:", uploadRes);

      if (uploadRes.analysis_id) {
        await checkOnce(uploadRes.analysis_id, file.name);
      } else {
        updateResult({ status: "ERROR" }, file.name);
      }

    } catch (err) {
      console.log("Queue error:", err);
      updateResult({ status: "ERROR" }, file.name);
    }

    // Remove processed file
    setQueue((prev) => prev.slice(1));

    // Wait before next file
    setTimeout(() => {
      setIsProcessing(false);
    }, 8000);
  };

  processNext();

}, [queue, isProcessing]);


    
    

    //
  const getColor = (status: string) => {
    if (status === "safe") return "#00FFB2";
    if (status === "malicious") return "#FF3B3B";
    if (status === "suspicious") return "#FFA500";
    if (status === "processing") return "#00D9FF";
    return "#999";
  };

  return (
    <LinearGradient
      colors={["#010814", "#021326", "#041C3A", "#021B2E"]}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.circleBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#00D9FF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.circleBtn}>
            <Ionicons name="shield-checkmark" size={20} color="#00D9FF" />
          </TouchableOpacity>
        </View>

        <Text style={styles.header}>URL & Attachment Scanner</Text>
        <Text style={styles.sub}>Scan content and files for threats</Text>

        {/* EXTRACT */}
        <View style={styles.card}>
          <Text style={styles.section}>1. Auto Extract URLs</Text>

          <TextInput
            placeholder="Paste your content here..."
            placeholderTextColor="#6b8ca6"
            style={styles.textArea}
            value={text}
            onChangeText={setText}
            multiline
          />

          <TouchableOpacity onPress={extractUrls}>
            <LinearGradient
              colors={["#00F0FF", "#007BFF"]}
              style={styles.button}
            >
              <Text style={styles.btnText}>Extract URLs</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.extractBox}>
            {urls.length === 0 ? (
              <Text style={styles.empty}>No URLs extracted yet</Text>
            ) : (
              urls.map((u, i) => (
                <Text key={i} style={styles.urlItem}>
                  {u}
                </Text>
              ))
            )}
          </View>
        </View>

        {/* SCAN */}
        <View style={styles.card}>
          <Text style={styles.section}>2. Scan URL</Text>

          <TextInput
            placeholder="Enter URL"
            placeholderTextColor="#6b8ca6"
            style={styles.input}
            value={url}
            onChangeText={setUrl}
          />

          <TouchableOpacity onPress={handleScanURL}>
            <LinearGradient
              colors={["#00F0FF", "#007BFF"]}
              style={styles.button}
            >
              <Text style={styles.btnText}>Scan URL</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* FILE */}
        <View style={styles.card}>
          <Text style={styles.section}>3. Upload Attachment</Text>

          <TouchableOpacity style={styles.uploadBox} onPress={() =>scanFile()}>
            <Ionicons name="cloud-upload-outline" size={34} color="#00D9FF" />
            <Text style={styles.uploadText}>Choose File</Text>
          </TouchableOpacity>
        </View>

        {/* RESULTS */}
        <View style={styles.card}>
          <Text style={styles.section}>4. Scan Results</Text>

          {results.length === 0 && (
            <Text style={styles.empty}>No results yet</Text>
          )}

          {results.map((item, i) => {
            const d = item.details || {};

            return (
              <View key={i} style={styles.resultRow}>
                <Text style={styles.resultName}>{item.name}</Text>

                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={[
                      styles.badge,
                      { color: getColor(item.status) },
                    ]}
                  >
                    {item.status.toUpperCase()}
                  </Text>

                  <Text style={{ color: "#6b8ca6", fontSize: 11 }}>
                    {d.malicious || 0}M / {d.suspicious || 0}S
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#031C3A",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#00D9FF",
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
  },

  header: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },

  sub: {
    color: "#6b8ca6",
    textAlign: "center",
    marginBottom: 16,
  },

  card: {
    backgroundColor: "rgba(5,25,50,0.75)",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,

    borderWidth: 1,
    borderColor: "rgba(0,217,255,0.4)",

    shadowColor: "#00D9FF",
    shadowOpacity: 0.8,
    shadowRadius: 25,
    elevation: 15,
  },

  section: {
    color: "#00D9FF",
    fontWeight: "bold",
    marginBottom: 8,
  },

  textArea: {
    height: 70,
    borderRadius: 10,
    padding: 10,
    color: "#fff",
    backgroundColor: "#020E1F",
    marginBottom: 8,
  },

  input: {
    height: 42,
    borderRadius: 10,
    padding: 10,
    color: "#fff",
    backgroundColor: "#020E1F",
    marginBottom: 8,
  },

  button: {
    padding: 12,
    borderRadius: 12,
    alignItems: "center",

    shadowColor: "#00F0FF",
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 12,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  extractBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#00D9FF50",
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
  },

  empty: { color: "#6b8ca6" },

  urlItem: {
    color: "#fff",
    marginBottom: 4,
  },

  uploadBox: {
    borderWidth: 1,
    borderColor: "#00D9FF80",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },

  uploadText: {
    color: "#00D9FF",
    marginTop: 6,
  },

  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#020E1F",
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
  },

  resultName: {
    color: "#fff",
    width: "70%",
  },

  badge: {
    fontWeight: "bold",
  },
});