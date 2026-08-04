import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, FolderKanban, Bell, Sun, Moon, LogOut, User, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../api/axios";
import { initials } from "../utils/constants";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const menuRef = useRef(null);

  const loadNotifications = () => {
    api.get("/notifications").then((res) => {
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    });
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const markAllRead = async () => {
    await api.put("/notifications/read-all");
    loadNotifications();
  };

  const navItem = (to, Icon, label) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? "bg-accent-soft text-accent dark:bg-emerald-950 dark:text-emerald-300"
            : "text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
        }`
      }
    >
      <Icon size={17} />
      {label}
    </NavLink>
  );

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 shrink-0 border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161b26] p-4 flex flex-col">
        <div className="mb-8 px-1">
          <div className="font-display text-xl font-semibold tracking-tight">TaskFlow</div>
          <div className="text-[11px] uppercase tracking-wide text-stone-400 mt-0.5">Team workspace</div>
        </div>
        <nav className="flex flex-col gap-1">
          {navItem("/", LayoutDashboard, "Dashboard")}
          {navItem("/projects", FolderKanban, "Projects")}
          {navItem("/profile", User, "Profile")}
        </nav>
        <div className="mt-auto pt-4 border-t border-stone-200 dark:border-stone-800">
          <button
            onClick={logout}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800 w-full"
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 shrink-0 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161b26] flex items-center justify-end px-5 gap-3">
          <button
            onClick={toggle}
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
            aria-label="Toggle dark mode"
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brick text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-semibold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1c222f] border border-stone-200 dark:border-stone-800 rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 dark:border-stone-800">
                  <span className="text-sm font-semibold">Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-xs text-accent dark:text-emerald-300 font-medium">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 && (
                    <div className="p-6 text-center text-sm text-stone-400">You're all caught up</div>
                  )}
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`px-4 py-3 text-sm border-b border-stone-50 dark:border-stone-800/50 ${
                        n.read ? "text-stone-400" : "text-stone-700 dark:text-stone-200 bg-accent-soft/40 dark:bg-emerald-950/20"
                      }`}
                    >
                      {n.message}
                      <div className="text-[11px] text-stone-400 mt-1">
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 pl-1">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                style={{ background: user?.avatarColor || "#2D5F4C" }}
              >
                {initials(user?.name)}
              </span>
              <ChevronDown size={14} className="text-stone-400" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-[#1c222f] border border-stone-200 dark:border-stone-800 rounded-xl shadow-lg z-50 py-1">
                <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800">
                  <div className="text-sm font-medium truncate">{user?.name}</div>
                  <div className="text-xs text-stone-400 truncate">{user?.email}</div>
                </div>
                <button
                  onClick={() => { setMenuOpen(false); navigate("/profile"); }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800"
                >
                  Profile settings
                </button>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm text-brick hover:bg-brick-soft dark:hover:bg-red-950/30"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
