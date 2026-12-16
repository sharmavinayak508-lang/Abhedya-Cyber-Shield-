import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function WorkSubmission() {
  const { profile } = useAuth();
  const [form, setForm] = useState({ title: "", report: "" });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      let imageUrl = "";
      if (file) {
        const storageRef = ref(storage, `work-proofs/${profile.id}/${Date.now()}-${file.name}`);
        await uploadBytes(storageRef, file);
        imageUrl = await getDownloadURL(storageRef);
      }
      await addDoc(collection(db, "workReports"), {
        employeeId: profile.id, employeeName: profile.name,
        title: form.title, report: form.report, imageUrl,
        status: "submitted", createdAt: serverTimestamp()
      });
      setForm({ title: "", report: "" }); setFile(null);
      setMsg("Work report posted. Your admin can review it now.");
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  }

  return (
    <section className="panel">
      <h2>Post today's work</h2>
      <form onSubmit={submit}>
        <input required placeholder="Work title" value={form.title} onChange={e => setForm({...form, title:e.target.value})}/>
        <textarea required placeholder="Describe what you completed, blockers, and results" value={form.report} onChange={e => setForm({...form, report:e.target.value})}/>
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])}/>
        <button disabled={busy}>{busy ? "Posting…" : "Post work report"}</button>
      </form>
      {msg && <p className="notice">{msg}</p>}
    </section>
  );
}