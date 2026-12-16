import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { collection, doc, onSnapshot, query, updateDoc, where, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { startTracking, stopTracking, LOCATION_TASK } from "../locationTask";
import * as Location from "expo-location";

export default function HomeScreen({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [tracking, setTracking] = useState(false);
  const [report, setReport] = useState("");
  const [reportTitle, setReportTitle] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const q = query(collection(db, "tasks"), where("assignedTo", "==", user.uid));
    return onSnapshot(q, snap => setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [user.uid]);

  useEffect(() => {
    Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).then(setTracking).catch(() => {});
  }, []);

  async function toggleTracking() {
    try {
      if (tracking) { await stopTracking(); setTracking(false); }
      else { await startTracking(); setTracking(true); }
    } catch (e) { Alert.alert("Location permission", e.message); }
  }

  async function completeTask(task) {
    await updateDoc(doc(db, "tasks", task.id), { status: "completed", completedAt: serverTimestamp() });
  }

  async function postWork() {
    if (!reportTitle.trim() || !report.trim()) return setMessage("Add a title and report first.");
    await addDoc(collection(db, "workReports"), {
      employeeId: user.uid, employeeName: user.displayName || user.email,
      title: reportTitle.trim(), report: report.trim(), imageUrl: "",
      status: "submitted", createdAt: serverTimestamp()
    });
    setReportTitle(""); setReport(""); setMessage("Work posted to your admin.");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.top}>
        <View><Text style={styles.kicker}>ON DUTY</Text><Text style={styles.title}>Hello, {user.displayName || "team member"}</Text></View>
        <TouchableOpacity onPress={onLogout}><Text style={styles.link}>Sign out</Text></TouchableOpacity>
      </View>

      <View style={styles.trackingCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{tracking ? "Live location is on" : "Location sharing is off"}</Text>
          <Text style={styles.muted}>Updates every 60 seconds or after 25 metres. A visible notification stays on while sharing.</Text>
        </View>
        <TouchableOpacity style={[styles.smallButton, tracking && styles.stop]} onPress={toggleTracking}>
          <Text style={styles.smallButtonText}>{tracking ? "Stop" : "Start"}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.section}>Today's tasks</Text>
      {tasks.length === 0 && <Text style={styles.muted}>No tasks assigned yet.</Text>}
      {tasks.map(task => (
        <View key={task.id} style={styles.task}>
          <View style={styles.taskTop}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.badge}>{task.status}</Text>
          </View>
          <Text style={styles.muted}>{task.description}</Text>
          <Text style={styles.meta}>Priority: {task.priority} · Due: {task.dueDate || "—"}</Text>
          {task.status !== "completed" && (
            <TouchableOpacity style={styles.complete} onPress={() => completeTask(task)}>
              <Text style={styles.completeText}>Mark complete</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <Text style={styles.section}>Post today's work</Text>
      <TextInput style={styles.input} placeholder="Work title" placeholderTextColor="#6f87a6" value={reportTitle} onChangeText={setReportTitle} />
      <TextInput style={[styles.input, styles.area]} placeholder="What did you complete?" placeholderTextColor="#6f87a6" value={report} onChangeText={setReport} multiline />
      <TouchableOpacity style={styles.button} onPress={postWork}><Text style={styles.buttonText}>Post work report</Text></TouchableOpacity>
      {!!message && <Text style={styles.message}>{message}</Text>}
      <Text style={styles.footer}>Cyber Shield · Location is shared only while tracking is on.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#07111f" },
  content: { padding: 20, paddingBottom: 50 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12, marginBottom: 22 },
  kicker: { color: "#5eead4", fontSize: 11, letterSpacing: 2, fontWeight: "700" },
  title: { color: "#fff", fontSize: 23, fontWeight: "800", marginTop: 4 },
  link: { color: "#9fb3d1", fontSize: 13 },
  trackingCard: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: "#0f1d31", borderColor: "#1e3555", borderWidth: 1, borderRadius: 14, padding: 16 },
  cardTitle: { color: "#fff", fontWeight: "700", marginBottom: 4 },
  muted: { color: "#8fa7c5", fontSize: 12, lineHeight: 18 },
  smallButton: { backgroundColor: "#18b7a0", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 9 },
  stop: { backgroundColor: "#ef4444" },
  smallButtonText: { color: "#04120f", fontWeight: "800" },
  section: { color: "#fff", fontSize: 17, fontWeight: "700", marginTop: 26, marginBottom: 10 },
  task: { backgroundColor: "#0f1d31", borderColor: "#1e3555", borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  taskTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  taskTitle: { color: "#fff", fontWeight: "700", flex: 1 },
  badge: { color: "#5eead4", backgroundColor: "#123b36", borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3, fontSize: 10, overflow: "hidden" },
  meta: { color: "#6f87a6", fontSize: 11, marginTop: 8 },
  complete: { alignSelf: "flex-start", backgroundColor: "#203a5c", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginTop: 10 },
  completeText: { color: "#dbeafe", fontWeight: "700", fontSize: 12 },
  input: { backgroundColor: "#0f1d31", borderColor: "#294467", borderWidth: 1, borderRadius: 10, color: "#fff", padding: 13, marginBottom: 10 },
  area: { minHeight: 100, textAlignVertical: "top" },
  button: { backgroundColor: "#18b7a0", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 4 },
  buttonText: { color: "#04120f", fontWeight: "800" },
  message: { color: "#fbbf24", marginTop: 10, fontSize: 12 },
  footer: { color: "#526b8a", fontSize: 11, textAlign: "center", marginTop: 30 }
});