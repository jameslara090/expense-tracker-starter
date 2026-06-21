import { useState, useEffect, useRef } from 'react'

const DEFAULT_NOTIFICATIONS = [
  { id: 1, title: "Large expense recorded", message: "Rent payment of $1,200 was added.", time: "2 min ago", read: false, type: "expense" },
  { id: 2, title: "Income received",        message: "Salary of $5,000 was recorded.",   time: "1 hr ago",  read: false, type: "income" },
  { id: 3, title: "Budget tip",             message: "You've spent 80% on food this month.", time: "3 hr ago", read: false, type: "info" },
  { id: 4, title: "New wallet added",       message: "Credit Card wallet is now active.", time: "Yesterday", read: true,  type: "wallet" },
];

const TYPE_STYLE = {
  expense: { icon: "bg-red-100 text-red-500",    dot: "bg-red-400" },
  income:  { icon: "bg-emerald-100 text-emerald-600", dot: "bg-emerald-400" },
  info:    { icon: "bg-blue-100 text-blue-500",   dot: "bg-blue-400" },
  wallet:  { icon: "bg-violet-100 text-violet-600", dot: "bg-violet-400" },
};

function TypeIcon({ type }) {
  if (type === "expense") return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
  );
  if (type === "income") return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
  );
  if (type === "wallet") return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("notifications");
    return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
  });
  const [open, setOpen] = useState(false);
  const drawerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const unread = notifications.filter(n => !n.read).length;

  const markRead = (id) =>
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const markAllRead = () =>
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  const dismiss = (id) =>
    setNotifications(prev => prev.filter(n => n.id !== id));

  const clearAll = () => setNotifications([]);

  return (
    <>
      {/* Bell button */}
      <button
        onClick={() => setOpen(true)}
        className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition cursor-pointer"
        aria-label="Notifications"
      >
        <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-40 transition-opacity"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-800">Notifications</h2>
            {unread > 0 && (
              <span className="rounded-full bg-red-100 text-red-500 text-xs font-semibold px-2 py-0.5">
                {unread} new
              </span>
            )}
          </div>
          <button
            onClick={() => setOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 transition cursor-pointer text-slate-400"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Actions */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between px-5 py-2 border-b border-slate-50">
            <button
              onClick={markAllRead}
              className="text-xs text-violet-600 hover:text-violet-700 font-medium transition cursor-pointer"
            >
              Mark all as read
            </button>
            <button
              onClick={clearAll}
              className="text-xs text-slate-400 hover:text-red-500 transition cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
              <svg className="w-10 h-10 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <p className="text-sm font-medium">No notifications</p>
              <p className="text-xs">You're all caught up!</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-50">
              {notifications.map(n => {
                const style = TYPE_STYLE[n.type] || TYPE_STYLE.info;
                return (
                  <li
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`flex gap-3 px-5 py-4 cursor-pointer transition hover:bg-slate-50 ${!n.read ? "bg-violet-50/50" : ""}`}
                  >
                    <span className={`mt-0.5 w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center ${style.icon}`}>
                      <TypeIcon type={n.type} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <p className={`text-sm font-medium leading-snug ${n.read ? "text-slate-600" : "text-slate-800"}`}>
                          {n.title}
                        </p>
                        <button
                          onClick={e => { e.stopPropagation(); dismiss(n.id); }}
                          className="flex-shrink-0 w-4 h-4 flex items-center justify-center text-slate-300 hover:text-red-400 transition cursor-pointer mt-0.5"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        {!n.read && <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />}
                        <span className="text-xs text-slate-300">{n.time}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}