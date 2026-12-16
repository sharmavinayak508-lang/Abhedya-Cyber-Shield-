import { useState } from "react";
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await updateProfile(cred.user, { displayName: form.name });
      await sendEmailVerification(cred.user);
      await setDoc(doc(db, "users", cred.user.uid), {
        name: form.name, email: form.email, role: "employee",
        emailVerified: false, createdAt: serverTimestamp(), lastLogin: serverTimestamp()
      });
      setMsg("Account created. Check your email and verify before signing in.");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) { setMsg(err.message); }
  }

  return (
    <div className="auth-card">
      <h1>Create Cyber Shield account</h1>
      <form onSubmit={submit}>
        <input required placeholder="Full name" value={form.name} onChange={e => setForm({...form, name:e.target.value})}/>
        <input required type="email" placeholder="Work email" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/>
        <input required minLength={8} type="password" placeholder="Password (8+ characters)" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/>
        <button>Create account</button>
      </form>
      {msg && <p className="notice">{msg}</p>}
      <p>Already registered? <Link to="/login">Sign in</Link></p>
    </div>
  );
}