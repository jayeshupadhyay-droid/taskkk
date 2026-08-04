import { PRIORITY, initials, fmtDate, isOverdue } from "../utils/constants";

export default function TaskCard({ task, onClick, onDragStart, onDragEnd, dragging }) {
  const pr = PRIORITY[task.priority];
  const overdue = task.status !== "done" && isOverdue(task.dueDate);

  return (
    <div
      className="ticket-card bg-white dark:bg-[#1c222f] border border-stone-200 dark:border-stone-800 rounded-xl px-3 pt-2.5 pb-3 cursor-grab shadow-sm"
      style={{ opacity: dragging ? 0.4 : 1 }}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2.5">
        <span className="font-mono text-[10.5px] text-stone-400 font-medium">
          TSK-{String(task.number ?? task._id.slice(-4)).padStart(3, "0")}
        </span>
      </div>

      <div className="text-[13.5px] font-medium leading-snug mb-2.5 text-stone-800 dark:text-stone-100">
        {task.title}
      </div>

      <div className="flex items-center justify-between">
        <span className={`text-[10.5px] font-semibold rounded px-1.5 py-0.5 uppercase tracking-wide ${pr.classes}`}>
          {pr.label}
        </span>
        <div className="flex items-center gap-1.5">
          {task.dueDate && (
            <span className={`text-[11px] ${overdue ? "text-brick dark:text-red-400 font-semibold" : "text-stone-400"}`}>
              {fmtDate(task.dueDate)}
            </span>
          )}
          {task.assignee && (
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[9.5px] font-semibold text-white"
              style={{ background: task.assignee.avatarColor }}
              title={task.assignee.name}
            >
              {initials(task.assignee.name)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
