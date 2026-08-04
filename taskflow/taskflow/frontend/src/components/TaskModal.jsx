import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { COLUMNS, PRIORITY } from "../utils/constants";

export default function TaskModal({ open, onClose, onSave, members, initial, defaultStatus }) {
  const [form, setForm] = useState(emptyForm(defaultStatus));

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title,
        description: initial.description || "",
        status: initial.status,
        priority: initial.priority,
        assignee: initial.assignee?._id || "",
        dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : "",
      });
    } else {
      setForm(emptyForm(defaultStatus));
    }
  }, [initial, defaultStatus, open]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, assignee: form.assignee || null, dueDate: form.dueDate || null });
  };

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-[#161b26] rounded-2xl w-full max-w-md p-6 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="font-display text-lg font-semibold">{initial ? "Edit task" : "New task"}</div>
          <button onClick={onClose} className="text-stone-400"><X size={18} /></button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-stone-500 mb-1 block">Title</label>
            <input
              autoFocus
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What needs doing?"
              className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-stone-500 mb-1 block">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Add context or requirements"
              className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-stone-500 mb-1 block">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
              >
                {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500 mb-1 block">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
              >
                {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-stone-500 mb-1 block">Assignee</label>
              <select
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
              >
                <option value="">Unassigned</option>
                {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500 mb-1 block">Due date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
              />
            </div>
          </div>

          <button type="submit" className="w-full py-2.5 rounded-lg bg-stone-900 dark:bg-emerald-700 text-white text-sm font-medium">
            {initial ? "Save changes" : "Create task"}
          </button>
        </form>
      </div>
    </div>
  );
}

function emptyForm(defaultStatus) {
  return { title: "", description: "", status: defaultStatus || "backlog", priority: "medium", assignee: "", dueDate: "" };
}
