import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";

export default function ReportsPanel() {
  const [reports, setReports] = useState([]);
  useEffect(() => onSnapshot(query(collection(db, "workReports"), orderBy("createdAt", "desc")),
    snap => setReports(snap.docs.map(d => ({ id: d.id, ...d.data() })))), []);

  return (
    <section className="panel">
      <h2>Work reports</h2>
      {reports.length === 0 && <p>No work posted yet.</p>}
      {reports.map(r => (
        <article key={r.id} className="task" style={{ marginBottom: 10 }}>
          <div className="task-top"><h3>{r.title}</h3><span className="badge">{r.status}</span></div>
          <small>{r.employeeName} · {r.createdAt?.toDate?.().toLocaleString?.() || "Just now"}</small>
          <p>{r.report}</p>
          {r.imageUrl && <a href={r.imageUrl} target="_blank" rel="noreferrer">View proof image</a>}
        </article>
      ))}
    </section>
  );
}