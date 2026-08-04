import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import api from "../api/axios";
import { COLUMNS, PRIORITY, initials } from "../utils/constants";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import TaskDetail from "../components/TaskDetail";

export default function ProjectBoard() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState("backlog");
  const [detailId, setDetailId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const loadProject = () => api.get(`/projects/${id}`).then((res) => setProject(res.data.project));
  const loadTasks = () => api.get("/tasks", { params: { project: id } }).then((res) => setTasks(res.data.tasks));

  useEffect(() => {
    loadProject();
    loadTasks();
  }, [id]);

  const members = useMemo(() => (project ? [project.owner, ...project.members] : []), [project]);

  const filtered = tasks.filter((t) => {
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    if (search.trim() && !t.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const byColumn = (colId) => filtered.filter((t) => t.status === colId);
  const detailTask = detailId ? tasks.find((t) => t._id === detailId) : null;

  const openCreate = (status) => {
    setEditingTask(null);
    setDefaultStatus(status || "backlog");
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
    setDetailId(null);
  };

  const saveTask = async (form) => {
    if (editingTask) {
      await api.put(`/tasks/${editingTask._id}`, form);
    } else {
      await api.post("/tasks", { ...form, project: id });
    }
    setModalOpen(false);
    loadTasks();
  };

  const deleteTask = async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
    setDetailId(null);
    loadTasks();
  };

  const moveTask = async (taskId, status) => {
    setTasks((ts) => ts.map((t) => (t._id === taskId ? { ...t, status } : t)));
    await api.put(`/tasks/${taskId}`, { status });
  };

  const handleDrop = (colId) => {
    if (dragId) moveTask(dragId, colId);
    setDragId(null);
    setDragOverCol(null);
  };

  const refreshDetail = async () => {
    const res = await api.get(`/tasks/${detailId}`);
    setTasks((ts) => ts.map((t) => (t._id === detailId ? res.data.task : t)));
  };

  if (!project) return <div className="text-sm text-stone-400">Loading board…</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: project.color }} />
            <div className="font-display text-xl font-semibold">{project.name}</div>
          </div>
          <div className="flex items-center gap-1.5 mt-1.5">
            {members.map((m) => (
              <span
                key={m._id}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold text-white"
                style={{ background: m.avatarColor }}
                title={m.name}
              >
                {initials(m.name)}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-2.5 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks"
              className="pl-8 pr-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#161b26] text-sm outline-none w-44"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#161b26] text-sm outline-none"
          >
            <option value="all">All priorities</option>
            {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button
            onClick={() => openCreate()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 dark:bg-emerald-700 text-white text-sm font-medium"
          >
            <Plus size={15} /> New task
          </button>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <div
            key={col.id}
            onDragOver={(e) => { e.preventDefault(); setDragOverCol(col.id); }}
            onDragLeave={() => setDragOverCol((c) => (c === col.id ? null : c))}
            onDrop={() => handleDrop(col.id)}
            className="w-64 shrink-0 rounded-xl p-1.5"
            style={{ background: dragOverCol === col.id ? "rgba(45,95,76,0.08)" : "transparent" }}
          >
            <div className="flex items-center justify-between px-2 py-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">{col.label}</span>
                <span className="text-[11px] text-stone-400 bg-white dark:bg-[#1c222f] border border-stone-200 dark:border-stone-700 rounded-full px-2">
                  {byColumn(col.id).length}
                </span>
              </div>
              <button onClick={() => openCreate(col.id)} className="text-stone-400"><Plus size={14} /></button>
            </div>

            <div className="flex flex-col gap-2 min-h-[40px]">
              {byColumn(col.id).map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  dragging={dragId === task._id}
                  onDragStart={() => setDragId(task._id)}
                  onDragEnd={() => setDragId(null)}
                  onClick={() => setDetailId(task._id)}
                />
              ))}
              {byColumn(col.id).length === 0 && (
                <div className="text-xs text-stone-400 text-center py-4 border border-dashed border-stone-200 dark:border-stone-800 rounded-lg">
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={saveTask}
        members={members}
        initial={editingTask}
        defaultStatus={defaultStatus}
      />

      {detailTask && (
        <TaskDetail
          task={detailTask}
          onClose={() => setDetailId(null)}
          onEdit={openEdit}
          onDelete={deleteTask}
          onRefresh={refreshDetail}
        />
      )}
    </div>
  );
}
