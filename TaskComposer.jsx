import { useEffect, useState } from "react";
import { addDoc, collection, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function TaskComposer() {
  const { profile } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", assignedTo: "", priority: "medium", dueDate: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getDocs(collection(db, "users")).then(snap =>
      setEmployees(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(u => u.role === "employee"))
    );
  }, []);

  async function submit(e) {
    e.preventDefault(); setMsg("");
    if (!form.assignedTo) return setMsg("Select an employee.");
    await addDoc(collection(db, "tasks"), {
      ...form, status: "pending", type: "daily",
      assignedBy: profile.id, createdAt: serverTimestamp(), completedAt: null
    });
    setForm({ title: "", description: "", assignedTo: "", priority: "medium", dueDate: "" });
    setMsg("Daily task assigned.");
  }

  return (
    <section className="panel">
      <h2>Assign a daily task</h2>
      <form onSubmit={submit}>
        <input required placeholder="Task title" value={form.title} onChange={e => setForm({...form, title:e.target.value})}/>
        <textarea required placeholder="What must be completed?" value={form.description} onChange={e => setForm({...form, description:e.target.value})}/>
        <select required value={form.assignedTo} onChange={e => setForm({...form, assignedTo:e.target.value})}>
          <option value="">Assign to employee</option>
          {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} — {emp.email}</option>)}
        </select>
        <select value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}>
          <option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option>
        </select>
        <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate:e.target.value})}/>
        <button>Assign task</button>
      </form>
      {msg && <p className="notice">{msg}</p>}
    </section>
  );
}