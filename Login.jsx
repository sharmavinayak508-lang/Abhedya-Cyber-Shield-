import { useState } from "react";
import { signInWithCustomToken, signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { loginWithBiometric } from "../lib/webauthn";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  async function passwordLogin(e) {
    e.preventDefault(); setMsg("");
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (!cred.user.emailVerified) {
        setMsg("Please verify your email first.");
        await auth.signOut(); return;
      }
      navigate("/");
    } catch (err) { setMsg(err.message); }
  }

  async function biometricLogin() {
    setMsg("");
    try {
      const { customToken } = await loginWithBiometric(email);
      await signInWithCustomToken(auth, customToken);
      navigate("/");
    } catch (err) { setMsg(err.message); }
  }

  return (
    <div className="auth-card">
      <h1>Sign in to Cyber Shield</h1>
      <form onSubmit={passwordLogin}>
        <input required type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}/>
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}/>
        <button>Sign in with password</button>
      </form>
      <button className="secondary" onClick={biometricLogin}>Use Face ID / fingerprint</button>
      {msg && <p className="notice">{msg}</p>}
      <p>New here? <Link to="/signup">Create an account</Link></p>
    </div>
  );
}