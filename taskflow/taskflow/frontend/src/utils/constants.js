export const COLUMNS = [
  { id: "backlog", label: "Backlog" },
  { id: "progress", label: "In progress" },
  { id: "review", label: "Review" },
  { id: "done", label: "Done" },
];

export const PRIORITY = {
  low: { label: "Low", classes: "text-stone-600 bg-stone-200 dark:text-stone-300 dark:bg-stone-700" },
  medium: { label: "Medium", classes: "text-accent bg-accent-soft dark:text-emerald-300 dark:bg-emerald-950" },
  high: { label: "High", classes: "text-brass bg-brass-soft dark:text-amber-300 dark:bg-amber-950" },
  urgent: { label: "Urgent", classes: "text-brick bg-brick-soft dark:text-red-300 dark:bg-red-950" },
};

export function initials(name = "") {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function fmtDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function isOverdue(d) {
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(d) < today;
}
