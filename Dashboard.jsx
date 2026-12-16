import { useEffect, useState } from "react";
import { collection, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import TaskList from "../components/TaskList";
import LocationPanel from "../components/LocationPanel";
import TaskComposer from "../components/TaskComposer";
import WorkSubmission from "../components/WorkSubmission";
import ReportsPanel from "../components/ReportsPanel";
import LiveMap from "../components/LiveMap";
import TeamPanel from "../components/TeamPanel";

export default function Dashboard() {
  const { profile, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [people, setPeople] = useState([]);
  const role = profile?.role || "employee";

  useEffect(() => {
    if (!profile) return;
    const q = role === "employee"
      ? query(collection(db, "tasks"), where("assignedTo", "==", profile.id))
      : query(collection(db, "tasks"));
    return onSnapshot(q, snap => setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [profile, role]);

  useEffect(() => {
    if (!profile || role === "employee") return;
    return onSnapshot(collection(db, "users"), snap =>
      setPeople(snap.docs.map(x => ({ id: x.id, ...x.data() })))
    );
  }, [profile, role]);

  const done = tasks.filter(t => t.status === "completed").length;
  return (
    <div className="shell">
      <header>
        <div><strong>Cyber Shield</strong><span className="pill">{role.replace("_"," ")}</span></div>
        <button className="ghost" onClick={logout}>Sign out</button>
      </header>
      <main>
        <h1>Welcome, {profile?.name || "team member"}</h1>
        <section className="stats">
          <div><span>Total tasks</span><b>{tasks.length}</b></div>
          <div><span>Completed</span><b>{done}</b></div>
          <div><span>Open</span><b>{tasks.length - done}</b></div>
        </section>
        {role === "employee" && <WorkSubmission />}
        {role !== "employee" && <TaskComposer />}
        {role !== "employee" && <ReportsPanel />}
        {role === "admin" && <TeamPanel />}
        <TaskList tasks={tasks} canManage={role !== "employee"} />
        <LocationPanel canViewAll={role !== "employee"} />
        {role === "super_admin" ? <LiveMap people={people} globe /> : <LiveMap people={people} />}
      </main>
    </div>
  );
}