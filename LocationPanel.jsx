import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function LocationPanel({ canViewAll }) {
  const { profile } = useAuth();
  const [people, setPeople] = useState([]);
  const [msg, setMsg] = useState("");

  async function shareLocation() {
    if (!navigator.geolocation) return setMsg("Geolocation is not supported on this device.");
    navigator.geolocation.getCurrentPosition(async pos => {
      await updateDoc(doc(db, "users", profile.id), {
        location: { lat: pos.coords.latitude, lng: pos.coords.longitude, updatedAt: serverTimestamp() }
      });
      setMsg("Location shared with your admin team.");
    }, err => setMsg(err.message), { enableHighAccuracy: true, timeout: 10000 });
  }

  useEffect(() => {
    if (!canViewAll) return;
    getDocs(collection(db, "users")).then(snap => setPeople(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [canViewAll]);

  return (
    <section className="panel" style={{ marginTop: 16 }}>
      <h2>Live locations</h2>
      <button onClick={shareLocation}>Share my current location</button>
      {msg && <p className="notice">{msg}</p>}
      {canViewAll && people.filter(p => p.location).map(p => (
        <p key={p.id}>
          <strong>{p.name}</strong> ({p.role}) —{" "}
          <a href={`https://maps.google.com/?q=${p.location.lat},${p.location.lng}`} target="_blank" rel="noreferrer">
            {p.location.lat.toFixed(4)}, {p.location.lng.toFixed(4)}
          </a>
        </p>
      ))}
    </section>
  );
}
