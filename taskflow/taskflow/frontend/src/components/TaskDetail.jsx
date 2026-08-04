import { useState, useRef } from "react";
import { X, Pencil, Trash2, Paperclip, Send } from "lucide-react";
import api from "../api/axios";
import { PRIORITY, initials, fmtDate, isOverdue } from "../utils/constants";

export default function TaskDetail({ task, onClose, onEdit, onDelete, onRefresh }) {
  const [comment, setComment] = useState("");
  const [posting, setPosting] = useState(false);
  const fileRef = useRef(null);

  if (!task) return null;
  const pr = PRIORITY[task.priority];

  const postComment = async () => {
    if (!comment.trim()) return;
    setPosting(true);
    try {
      await api.post(`/tasks/${task._id}/comments`, { text: comment });
      setComment("");
      onRefresh();
    } finally {
      setPosting(false);
    }
  };

  const uploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    await api.post(`/tasks/${task._id}/attachments`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    onRefresh();
    fileRef.current.value = "";
  };

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/40 flex justify-end z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md h-full bg-white dark:bg-[#161b26] p-6 overflow-y-auto border-l border-stone-200 dark:border-stone-800">
        <div className="flex justify-between items-start mb-4">
          <span className="font-mono text-xs text-stone-400">
            TSK-{String(task.number ?? task._id.slice(-4)).padStart(3, "0")}
          </span>
          <button onClick={onClose} className="text-stone-400"><X size={18} /></button>
        </div>

        <div className="font-display text-lg font-semibold leading-snug mb-4">{task.title}</div>

        {task.description && (
          <div className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed mb-5">{task.description}</div>
        )}

        <div className="space-y-3 mb-5">
          <Row label="Priority">
            <span className={`text-xs font-semibold rounded px-2 py-0.5 ${pr.classes}`}>{pr.label}</span>
          </Row>
          <Row label="Assignee">
            {task.assignee ? (
              <div className="flex items-center gap-2">
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-semibold text-white"
                  style={{ background: task.assignee.avatarColor }}
                >
                  {initials(task.assignee.name)}
                </span>
                <span className="text-sm">{task.assignee.name}</span>
              </div>
            ) : (
              <span className="text-sm text-stone-400">Unassigned</span>
            )}
          </Row>
          <Row label="Due date">
            <span className={`text-sm ${task.dueDate && isOverdue(task.dueDate) && task.status !== "done" ? "text-brick font-semibold" : ""}`}>
              {task.dueDate ? fmtDate(task.dueDate) : "—"}
            </span>
          </Row>
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => onEdit(task)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-medium">
            <Pencil size={13} /> Edit
          </button>
          <button onClick={() => onDelete(task._id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brick-soft dark:bg-red-950/30 text-brick dark:text-red-400 text-xs font-medium">
            <Trash2 size={13} /> Delete
          </button>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-stone-400">Attachments</div>
            <button onClick={() => fileRef.current.click()} className="text-xs text-accent dark:text-emerald-400 flex items-center gap-1">
              <Paperclip size={12} /> Add file
            </button>
            <input ref={fileRef} type="file" className="hidden" onChange={uploadFile} />
          </div>
          <div className="space-y-1.5">
            {(task.attachments || []).map((a) => (
              <a
                key={a._id}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-800/60 rounded-lg px-2.5 py-1.5"
              >
                <Paperclip size={12} className="text-stone-400 shrink-0" />
                <span className="truncate">{a.originalName}</span>
              </a>
            ))}
            {(!task.attachments || task.attachments.length === 0) && (
              <div className="text-xs text-stone-400">No files attached yet</div>
            )}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2">Comments</div>
          <div className="space-y-3 mb-3">
            {(task.comments || []).map((c) => (
              <div key={c._id} className="flex gap-2">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold text-white shrink-0"
                  style={{ background: c.author?.avatarColor }}
                >
                  {initials(c.author?.name)}
                </span>
                <div>
                  <div className="text-xs font-medium">{c.author?.name}</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">{c.text}</div>
                </div>
              </div>
            ))}
            {(!task.comments || task.comments.length === 0) && (
              <div className="text-xs text-stone-400">No comments yet</div>
            )}
          </div>
          <div className="flex gap-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && postComment()}
              placeholder="Write a comment"
              className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-xs outline-none"
            />
            <button onClick={postComment} disabled={posting} className="px-3 rounded-lg bg-stone-900 dark:bg-emerald-700 text-white">
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-stone-400">{label}</span>
      {children}
    </div>
  );
}
