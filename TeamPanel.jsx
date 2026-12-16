import { useEffect, useState } from "react";
import { collection, getDocs, doc, setDoc, arrayUnion } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function TeamPanel() {
  const { profile } = useAuth();
  const [team, setTeam] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    getDocs(collection(db, "users")).then(snap => {
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setEmployees(all.filter(u => u.role === "employee"));
      setTeam(all.find(u => u.id === profile.id) || null);
    });
  }, [profile]);

  async function addMember() {
    if (!selected) return;
    await setDoc(doc(db, "teams", profile.id), {
      adminId: profile.id, memberIds: arrayUnion(selected), seatLimit: 5
    }, { merge: true });
    setTeam(t => ({ ...t, memberIds: [...(t.memberIds || []), selected] }));
    setSelected("");
  }

  return (
    <section className="panel">
      <h2>Your team</h2>
      <p>Seat limit: {team?.seatLimit || 5} · Members: {team?.memberIds?.length || 0}</p>
      <select value={selected} onChange={e => setSelected(e.target.value)}>
        <option value="">Choose an employee</option>
        {employees.map(e => <option key={e.id} value={e.id}>{e.name} — {e.email}</option>)}
      </select>
      <button onClick={addMember}>Add to my team</button>
    </section>
  );
}