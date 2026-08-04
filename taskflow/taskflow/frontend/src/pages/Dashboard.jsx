import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, CheckCircle2, AlertTriangle, ListChecks } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { PRIORITY, COLUMNS } from "../utils/constants";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get("/projects/stats/dashboard").then((res) => setStats(res.data));
    api.get("/projects").then((res) => setProjects(res.data.projects));
  }, []);

  const cards = stats
    ? [
        { label: "Projects", value: stats.totalProjects, icon: FolderKanban },
        { label: "My tasks", value: stats.myTasks, icon: ListChecks },
        { label: "Completed", value: stats.completedTasks, icon: CheckCircle2 },
        { label: "Overdue", value: stats.overdue, icon: AlertTriangle },
      ]
    : [];

  const maxStatus = stats ? Math.max(1, ...Object.values(stats.byStatus)) : 1;
  const maxPriority = stats ? Math.max(1, ...Object.values(stats.byPriority)) : 1;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="font-display text-2xl font-semibold">Welcome back, {user?.name?.split(" ")[0]}</div>
        <div className="text-sm text-stone-400 mt-1">Here's what's happening across your projects</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-stone-400 uppercase tracking-wide">{label}</span>
              <Icon size={16} className="text-stone-300 dark:text-stone-600" />
            </div>
            <div className="font-display text-2xl font-semibold">{value ?? "—"}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-5">
          <div className="text-sm font-semibold mb-4">Tasks by status</div>
          <div className="space-y-3">
            {COLUMNS.map((c) => (
              <div key={c.id}>
                <div className="flex justify-between text-xs text-stone-500 mb-1">
                  <span>{c.label}</span>
                  <span>{stats?.byStatus?.[c.id] ?? 0}</span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${((stats?.byStatus?.[c.id] ?? 0) / maxStatus) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-5">
          <div className="text-sm font-semibold mb-4">Tasks by priority</div>
          <div className="space-y-3">
            {Object.entries(PRIORITY).map(([key, p]) => (
              <div key={key}>
                <div className="flex justify-between text-xs text-stone-500 mb-1">
                  <span>{p.label}</span>
                  <span>{stats?.byPriority?.[key] ?? 0}</span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brass"
                    style={{ width: `${((stats?.byPriority?.[key] ?? 0) / maxPriority) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold">Your projects</div>
        <Link to="/projects" className="text-xs text-accent dark:text-emerald-400 font-medium">
          View all
        </Link>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {projects.slice(0, 3).map((p) => (
          <Link
            key={p._id}
            to={`/projects/${p._id}`}
            className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-4 hover:border-accent/40 transition-colors"
          >
            <span className="w-2.5 h-2.5 rounded-full inline-block mb-3" style={{ background: p.color }} />
            <div className="text-sm font-medium mb-1">{p.name}</div>
            <div className="text-xs text-stone-400 line-clamp-2">{p.description || "No description yet"}</div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="text-sm text-stone-400 col-span-3 border border-dashed border-stone-200 dark:border-stone-800 rounded-2xl p-6 text-center">
            No projects yet — head to Projects to create your first one.
          </div>
        )}
      </div>
    </div>
  );
}
