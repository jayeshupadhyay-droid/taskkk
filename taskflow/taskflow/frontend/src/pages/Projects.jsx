import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, X, Users } from "lucide-react";
import api from "../api/axios";
import { initials } from "../utils/constants";

const PROJECT_COLORS = ["#2D5F4C", "#B8863F", "#5C6FA0", "#A6432E", "#6B5B95", "#3C7A89"];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", color: PROJECT_COLORS[0], members: [] });
  const [loading, setLoading] = useState(true);

  const load = () => api.get("/projects").then((res) => { setProjects(res.data.projects); setLoading(false); });

  useEffect(() => {
    load();
    api.get("/users").then((res) => setUsers(res.data.users));
  }, []);

  const toggleMember = (id) => {
    setForm((f) => ({
      ...f,
      members: f.members.includes(id) ? f.members.filter((m) => m !== id) : [...f.members, id],
    }));
  };

  const createProject = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await api.post("/projects", form);
    setForm({ name: "", description: "", color: PROJECT_COLORS[0], members: [] });
    setModalOpen(false);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-display text-2xl font-semibold">Projects</div>
          <div className="text-sm text-stone-400 mt-1">All the initiatives you own or collaborate on</div>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 dark:bg-emerald-700 text-white text-sm font-medium"
        >
          <Plus size={16} /> New project
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-stone-400">Loading…</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Link
              key={p._id}
              to={`/projects/${p._id}`}
              className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 hover:border-accent/40 transition-colors flex flex-col"
            >
              <span className="w-2.5 h-2.5 rounded-full inline-block mb-3" style={{ background: p.color }} />
              <div className="font-display text-lg font-semibold mb-1">{p.name}</div>
              <div className="text-sm text-stone-400 mb-4 line-clamp-2 flex-1">{p.description || "No description yet"}</div>
              <div className="flex items-center gap-1.5 pt-3 border-t border-stone-100 dark:border-stone-800">
                <Users size={13} className="text-stone-300 dark:text-stone-600" />
                <div className="flex -space-x-1.5">
                  {[p.owner, ...p.members].slice(0, 4).map((m) => (
                    <span
                      key={m._id}
                      className="w-6 h-6 rounded-full border-2 border-white dark:border-[#161b26] flex items-center justify-center text-[9px] font-semibold text-white"
                      style={{ background: m.avatarColor }}
                      title={m.name}
                    >
                      {initials(m.name)}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
          {projects.length === 0 && (
            <div className="col-span-3 text-sm text-stone-400 border border-dashed border-stone-200 dark:border-stone-800 rounded-2xl p-8 text-center">
              No projects yet. Create one to start organizing tasks.
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div onClick={() => setModalOpen(false)} className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-[#161b26] rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-display text-lg font-semibold">New project</div>
              <button onClick={() => setModalOpen(false)} className="text-stone-400">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={createProject} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-stone-500 mb-1 block">Project name</label>
                <input
                  autoFocus
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
                  placeholder="e.g. Mobile App v2"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-500 mb-1 block">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none resize-none"
                  placeholder="What is this project about?"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-500 mb-1 block">Color</label>
                <div className="flex gap-2">
                  {PROJECT_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setForm({ ...form, color: c })}
                      className="w-7 h-7 rounded-full"
                      style={{ background: c, outline: form.color === c ? "2px solid #1C2333" : "none", outlineOffset: 2 }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-stone-500 mb-1 block">Team members</label>
                <div className="flex flex-wrap gap-2">
                  {users.map((u) => (
                    <button
                      type="button"
                      key={u._id}
                      onClick={() => toggleMember(u._id)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border ${
                        form.members.includes(u._id)
                          ? "border-accent bg-accent-soft text-accent dark:bg-emerald-950 dark:text-emerald-300"
                          : "border-stone-200 dark:border-stone-700 text-stone-500"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] text-white font-semibold"
                        style={{ background: u.avatarColor }}
                      >
                        {initials(u.name)}
                      </span>
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-lg bg-stone-900 dark:bg-emerald-700 text-white text-sm font-medium">
                Create project
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
