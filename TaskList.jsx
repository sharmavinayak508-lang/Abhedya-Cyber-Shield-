import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

export default function TaskList({ tasks, canManage }) {
  async function complete(task) {
    await updateDoc(doc(db, "tasks", task.id), {
      status: "completed", completedAt: serverTimestamp()
    });
  }
  return (
    <section className="panel">
      <h2>Tasks</h2>
      {tasks.length === 0 && <p>No tasks assigned yet.</p>}
      <div className="task-grid">
        {tasks.map(t => (
          <article key={t.id} className="task">
            <div className="task-top"><h3>{t.title}</h3><span className={"badge " + t.status}>{t.status}</span></div>
            <p>{t.description}</p>
            <small>Priority: {t.priority} · Due: {t.dueDate || "—"}</small>
            {t.status !== "completed" && <button onClick={() => complete(t)}>Mark complete</button>}
          </article>
        ))}
      </div>
    </section>
  );
}