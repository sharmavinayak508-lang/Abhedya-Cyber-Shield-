import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setBusy(true); setError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.wrap}>
      <Text style={styles.logo}>CYBER SHIELD</Text>
      <Text style={styles.sub}>Employee field app</Text>
      <TextInput style={styles.input} placeholder="Work email" placeholderTextColor="#6f87a6" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#6f87a6" value={password} onChangeText={setPassword} secureTextEntry />
      <TouchableOpacity style={styles.button} onPress={login} disabled={busy}>
        {busy ? <ActivityIndicator color="#04120f" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </TouchableOpacity>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "center", padding: 28 },
  logo: { color: "#5eead4", fontSize: 13, letterSpacing: 3, fontWeight: "700", marginBottom: 6 },
  sub: { color: "#fff", fontSize: 28, fontWeight: "800", marginBottom: 26 },
  input: { backgroundColor: "#0f1d31", borderColor: "#294467", borderWidth: 1, borderRadius: 10, color: "#fff", padding: 14, marginBottom: 10 },
  button: { backgroundColor: "#18b7a0", borderRadius: 10, padding: 15, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#04120f", fontWeight: "800" },
  error: { color: "#fbbf24", marginTop: 12, fontSize: 12 }
});