import { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./src/firebase";
import "./src/locationTask";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u); setLoading(false);
  }), []);

  if (loading) return (
    <SafeAreaView style={styles.center}>
      <ActivityIndicator color="#18b7a0" size="large" />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {user?.emailVerified ? (
        <HomeScreen user={user} onLogout={() => signOut(auth)} />
      ) : user ? (
        <View style={styles.center}>
          <Text style={styles.title}>Verify your email</Text>
          <Text style={styles.muted}>Open the verification link sent to {user.email}, then sign in again.</Text>
        </View>
      ) : (
        <LoginScreen />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#07111f" },
  center: { flex: 1, backgroundColor: "#07111f", alignItems: "center", justifyContent: "center", padding: 24 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 8 },
  muted: { color: "#9fb3d1", textAlign: "center" }
});