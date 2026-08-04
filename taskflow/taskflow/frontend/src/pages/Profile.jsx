import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/constants";

const AVATAR_COLORS = ["#2D5F4C", "#B8863F", "#5C6FA0", "#A6432E", "#6B5B95", "#3C7A89"];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", bio: user?.bio || "", avatarColor: user?.avatarColor || AVATAR_COLORS[0] });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [savedMsg, setSavedMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await api.put("/users/profile", form);
    updateUser(res.data.user);
    setSavedMsg("Profile updated");
    setTimeout(() => setSavedMsg(""), 2000);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwMsg("");
    try {
      await api.put("/users/password", pwForm);
      setPwForm({ currentPassword: "", newPassword: "" });
      setPwMsg("Password changed");
      setTimeout(() => setPwMsg(""), 2000);
    } catch (err) {
      setPwError(err.response?.data?.message || "Couldn't change password");
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="font-display text-2xl font-semibold mb-6">Profile settings</div>

      <form onSubmit={saveProfile} className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4 mb-6">
        <div className="flex items-center gap-4 mb-2">
          <span
            className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-semibold"
            style={{ background: form.avatarColor }}
          >
            {initials(form.name)}
          </span>
          <div className="flex gap-2">
            {AVATAR_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setForm({ ...form, avatarColor: c })}
                className="w-6 h-6 rounded-full"
                style={{ background: c, outline: form.avatarColor === c ? "2px solid #1C2333" : "none", outlineOffset: 2 }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-stone-500 mb-1 block">Full name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-500 mb-1 block">Email</label>
          <input
            disabled
            value={user?.email}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 text-sm outline-none text-stone-400"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-500 mb-1 block">Bio</label>
          <textarea
            rows={3}
            maxLength={280}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="A short line about what you work on"
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none resize-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-emerald-700 text-white text-sm font-medium">
            Save changes
          </button>
          {savedMsg && <span className="text-xs text-accent dark:text-emerald-400">{savedMsg}</span>}
        </div>
      </form>

      <form onSubmit={changePassword} className="bg-white dark:bg-[#161b26] border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
        <div className="text-sm font-semibold mb-1">Change password</div>
        {pwError && <div className="text-sm text-brick bg-brick-soft dark:bg-red-950/40 dark:text-red-300 rounded-lg px-3 py-2">{pwError}</div>}
        <div>
          <label className="text-xs font-medium text-stone-500 mb-1 block">Current password</label>
          <input
            type="password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-stone-500 mb-1 block">New password</label>
          <input
            type="password"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="px-4 py-2 rounded-lg border border-stone-200 dark:border-stone-700 text-sm font-medium">
            Update password
          </button>
          {pwMsg && <span className="text-xs text-accent dark:text-emerald-400">{pwMsg}</span>}
        </div>
      </form>
    </div>
  );
}
