// 📂 app/admin-dashboard.tsx

import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import {
  ArrowLeft,
  BarChart3,
  Bell,
  ChevronRight,
  Download,
  FileText,
  Filter,
  MoreVertical,
  Search,
  ShieldAlert,
  User,
} from "lucide-react-native";

import { useRouter } from "expo-router";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

const API_URL =
  "https://security-backend-production-72c2.up.railway.app";

export default function AdminDashboard() {

  const router = useRouter();

  const [logs, setLogs] = useState<any[]>([]);

  const [displayLogs, setDisplayLogs] =
    useState<any[]>([]);

  const [panelTitle, setPanelTitle] =
    useState("Recent Activity Logs");

  const [stats, setStats] = useState({
    total_logs: 0,
    security_events: 0,
    reports: 0,
  });

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  // ✅ FETCH LOGS

  const fetchLogs = async () => {

    try {

      const response = await fetch(
        `${API_URL}/admin-dashboard`
      );

      const data = await response.json();

      console.log(
        "ADMIN DATA:",
        data
      );

      setLogs(
        data.recent_logs || []
      );

      setDisplayLogs(
        data.recent_logs || []
      );

      setStats({
        total_logs:
          data.total_logs || 0,

        security_events:
          data.security_events || 0,

        reports:
          data.reports || 0,
      });

    } catch (error) {

      console.log(
        "FETCH ERROR:",
        error
      );

    } finally {

      setLoading(false);

    }
  };

  // ✅ EXPORT LOGS

  const exportLogs = async () => {

    try {

      const content = JSON.stringify(
        displayLogs,
        null,
        2
      );

      const fileUri =
        (FileSystem as any)
          .cacheDirectory +
        "admin_logs.json";

      await FileSystem.writeAsStringAsync(
        fileUri,
        content
      );

      await Sharing.shareAsync(
        fileUri
      );

      console.log(
        "Logs exported successfully"
      );

    } catch (error) {

      console.log(
        "EXPORT ERROR:",
        error
      );

    }
  };

  // ✅ VIEW LOGS

  const viewLogs = () => {

    setPanelTitle(
      "All Activity Logs"
    );

    setDisplayLogs(logs);

  };

  // ✅ VIEW EVENTS

  const viewEvents = () => {

    const events = logs.filter(
      (item) =>
        item.type === "Phishing" ||
        item.type === "SOS"
    );

    setPanelTitle(
      "Security Events"
    );

    setDisplayLogs(events);

  };

  // ✅ VIEW ALL LOGS

  const viewAllLogs = () => {

    setPanelTitle(
      "Complete Logs"
    );

    setDisplayLogs(logs);

  };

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
            style={styles.iconBtn}
            onPress={() =>
              router.back()
            }
          >
            <ArrowLeft
              color="#00D9FF"
              size={26}
            />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>

            <Text style={styles.title}>
              Admin Dashboard
            </Text>

            <Text
              style={styles.subtitle}
            >
              Welcome back,{" "}

              <Text
                style={{
                  color: "#00D9FF",
                }}
              >
                Admin
              </Text>

            </Text>

          </View>

          <View
            style={styles.rightIcons}
          >

            <TouchableOpacity
              style={styles.iconBtn}
            >
              <Search
                color="#FFFFFF"
                size={22}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconBtn}
            >

              <Bell
                color="#FFFFFF"
                size={22}
              />

              <View style={styles.badge}>
                <Text
                  style={
                    styles.badgeText
                  }
                >
                  {
                    stats.security_events
                  }
                </Text>
              </View>

            </TouchableOpacity>

          </View>

        </View>

        {/* CARDS */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={
            false
          }
          contentContainerStyle={{
            paddingHorizontal: 20,
          }}
        >

          {/* CARD 1 */}

          <LinearGradient
            colors={[
              "rgba(0,217,255,0.15)",
              "rgba(0,0,0,0.3)",
            ]}
            style={styles.card}
          >

            <View style={styles.cardIcon}>
              <FileText
                color="#00D9FF"
                size={30}
              />
            </View>

            <Text style={styles.cardTitle}>
              Activity Logs
            </Text>

            <Text style={styles.bigNumber}>
              {stats.total_logs}
            </Text>

            <Text style={styles.smallText}>
              Total Logs
            </Text>

            <TouchableOpacity
              style={styles.bottomRow}
              onPress={viewLogs}
            >

              <Text
                style={
                  styles.bottomText
                }
              >
                View Logs
              </Text>

              <ChevronRight
                color="#FFFFFF"
              />

            </TouchableOpacity>

          </LinearGradient>

          {/* CARD 2 */}

          <LinearGradient
            colors={[
              "rgba(255,0,90,0.15)",
              "rgba(0,0,0,0.3)",
            ]}
            style={styles.card}
          >

            <View
              style={[
                styles.cardIcon,
                {
                  borderColor:
                    "#FF005C",
                },
              ]}
            >
              <ShieldAlert
                color="#FF005C"
                size={30}
              />
            </View>

            <Text style={styles.cardTitle}>
              Security Events
            </Text>

            <Text style={styles.bigNumber}>
              {stats.security_events}
            </Text>

            <Text style={styles.smallText}>
              Phishing + SOS
            </Text>

            <TouchableOpacity
              style={styles.bottomRow}
              onPress={viewEvents}
            >

              <Text
                style={
                  styles.bottomText
                }
              >
                View Events
              </Text>

              <ChevronRight
                color="#FFFFFF"
              />

            </TouchableOpacity>

          </LinearGradient>

          {/* CARD 3 */}

          <LinearGradient
            colors={[
              "rgba(0,255,200,0.12)",
              "rgba(0,0,0,0.3)",
            ]}
            style={styles.card}
          >

            <View
              style={[
                styles.cardIcon,
                {
                  borderColor:
                    "#00FFD1",
                },
              ]}
            >
              <BarChart3
                color="#00FFD1"
                size={30}
              />
            </View>

            <Text style={styles.cardTitle}>
              Reports
            </Text>

            <Text style={styles.bigNumber}>
              {stats.reports}
            </Text>

            <Text style={styles.smallText}>
              Reports Generated
            </Text>

            <TouchableOpacity
              style={styles.bottomRow}
              onPress={exportLogs}
            >

              <Text
                style={
                  styles.bottomText
                }
              >
                Export Reports
              </Text>

              <ChevronRight
                color="#FFFFFF"
              />

            </TouchableOpacity>

          </LinearGradient>

        </ScrollView>

        {/* LOG PANEL */}

        <LinearGradient
          colors={[
            "rgba(20,30,60,0.95)",
            "rgba(5,8,25,0.98)",
          ]}
          style={styles.panel}
        >

          {/* PANEL HEADER */}

          <View
            style={styles.panelHeader}
          >

            <View
              style={
                styles.panelTitleRow
              }
            >

              <View
                style={styles.smallIcon}
              >
                <FileText
                  color="#00D9FF"
                  size={22}
                />
              </View>

              <Text
                style={
                  styles.panelTitle
                }
              >
                {panelTitle}
              </Text>

            </View>

            <View
              style={
                styles.panelActions
              }
            >

              <TouchableOpacity
                style={
                  styles.actionBtn
                }
              >

                <Filter
                  color="#FFFFFF"
                  size={18}
                />

                <Text
                  style={
                    styles.actionText
                  }
                >
                  Filter
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={
                  styles.exportBtn
                }
                onPress={exportLogs}
              >

                <Download
                  color="#00D9FF"
                  size={18}
                />

                <Text
                  style={
                    styles.exportText
                  }
                >
                  Export
                </Text>

              </TouchableOpacity>

            </View>

          </View>

          {/* LOADING */}

          {loading ? (

            <ActivityIndicator
              size="large"
              color="#00D9FF"
              style={{
                marginTop: 50,
              }}
            />

          ) : (

            <>

              {/* TABLE */}

              {displayLogs.map(
                (item, index) => (

                  <View
                    key={index}
                    style={styles.logRow}
                  >

                    <View
                      style={styles.avatar}
                    >
                      <User
                        color="#FFFFFF"
                        size={18}
                      />
                    </View>

                    <View
                      style={{ flex: 1 }}
                    >

                      <Text
                        style={
                          styles.username
                        }
                      >
                        {item.username}
                      </Text>

                      <Text
                        style={
                          styles.action
                        }
                      >
                        {item.action}
                      </Text>

                      <Text
                        style={
                          styles.timeText
                        }
                      >
                        {item.time}
                      </Text>

                    </View>

                    <View
                      style={[
                        styles.typeBadge,

                        item.type ===
                          "Phishing" && {
                          backgroundColor:
                            "rgba(255,0,90,0.18)",
                        },

                        item.type ===
                          "SOS" && {
                          backgroundColor:
                            "rgba(255,80,80,0.18)",
                        },

                        item.type ===
                          "Update" && {
                          backgroundColor:
                            "rgba(0,255,150,0.18)",
                        },
                      ]}
                    >

                      <Text
                        style={
                          styles.typeText
                        }
                      >
                        {item.type}
                      </Text>

                    </View>

                    <TouchableOpacity>

                      <MoreVertical
                        color="#888"
                        size={20}
                      />

                    </TouchableOpacity>

                  </View>

                )
              )}

              {/* VIEW ALL */}

              <TouchableOpacity
                style={
                  styles.viewAllBtn
                }
                onPress={viewAllLogs}
              >

                <Text
                  style={
                    styles.viewAllText
                  }
                >
                  View All Logs
                </Text>

                <ChevronRight
                  color="#00D9FF"
                />

              </TouchableOpacity>

            </>

          )}

        </LinearGradient>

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
    paddingHorizontal: 20,
    paddingTop: 70,
    marginBottom: 25,
  },

  iconBtn: {
    width: 56,
    height: 56,
    borderRadius: 30,
    borderWidth: 1,
    borderColor:
      "rgba(0,217,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(255,255,255,0.04)",
    marginRight: 12,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
  },

  subtitle: {
    color: "#9EA7C7",
    marginTop: 5,
    fontSize: 16,
  },

  rightIcons: {
    flexDirection: "row",
    gap: 10,
  },

  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#00D9FF",
    justifyContent: "center",
    alignItems: "center",
  },

  badgeText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 11,
  },

  card: {
    width: 280,
    borderRadius: 30,
    padding: 22,
    marginRight: 18,
    borderWidth: 1,
    borderColor:
      "rgba(0,217,255,0.2)",
  },

  cardIcon: {
    width: 76,
    height: 76,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: "#00D9FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },

  bigNumber: {
    color: "#FFFFFF",
    fontSize: 50,
    fontWeight: "800",
    marginTop: 12,
  },

  smallText: {
    color: "#9EA7C7",
    marginTop: 5,
    fontSize: 17,
  },

  bottomRow: {
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor:
      "rgba(255,255,255,0.08)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  bottomText: {
    color: "#FFFFFF",
    fontSize: 18,
  },

  panel: {
    marginHorizontal: 20,
    marginTop: 30,
    borderRadius: 35,
    padding: 22,
    borderWidth: 1,
    borderColor:
      "rgba(0,217,255,0.15)",
  },

  panelHeader: {
    marginBottom: 25,
  },

  panelTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  smallIcon: {
    width: 55,
    height: 55,
    borderRadius: 28,
    borderWidth: 1,
    borderColor:
      "rgba(0,217,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  panelTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },

  panelActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor:
      "rgba(255,255,255,0.05)",
  },

  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#00D9FF",
    backgroundColor:
      "rgba(0,217,255,0.08)",
  },

  actionText: {
    color: "#FFFFFF",
  },

  exportText: {
    color: "#00D9FF",
    fontWeight: "700",
  },

  logRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor:
      "rgba(255,255,255,0.05)",
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor:
      "rgba(0,217,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  username: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  action: {
    color: "#9EA7C7",
    marginTop: 4,
  },

  timeText: {
    color: "#7381B3",
    marginTop: 4,
    fontSize: 12,
  },

  typeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },

  typeText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  viewAllBtn: {
    marginTop: 30,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  viewAllText: {
    color: "#00D9FF",
    fontSize: 20,
    fontWeight: "700",
  },

});