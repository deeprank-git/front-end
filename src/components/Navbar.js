"use client";
import { useState, useRef, useEffect } from "react";
import { useNotifications } from "./NotificationContext";

const Navbar = ({ onMenuClick, userInitial = "U", userName = "User" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const ctx = useNotifications();
  const notifs      = ctx?.notifs      ?? [];
  const markRead    = ctx?.markRead    ?? (() => {});
  const markAllRead = ctx?.markAllRead ?? (() => {});

  const unreadCount = notifs.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <header className="w-full bg-white/95 backdrop-blur-sm border-b border-slate-100/80 px-6 py-4 shadow-[0_1px_8px_rgba(0,0,0,0.06)] sticky top-0 z-40 transition-shadow duration-200">
      <div className="flex items-center justify-between">

        {/* Left */}
        <div className="flex items-center gap-3">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="md:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
              aria-label="Toggle menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          <span className="text-base font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent select-none">
            DeepRank
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">

          {/* Notification Bell */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setIsOpen((prev) => !prev)}
              className="relative p-2 rounded-xl hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-all duration-200"
              aria-label="Notifications"
            >
              <svg className="w-4 h-4 transition-transform duration-200 hover:rotate-12" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>

            {/* Dropdown */}
            {isOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-fade-in-up">

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                {/* Notification List */}
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {notifs.map((n, idx) => (
                    <button
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      style={{ animationDelay: `${idx * 40}ms` }}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-blue-50/40 transition-colors animate-fade-in-right ${n.read ? "opacity-50" : ""}`}
                    >
                      <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${n.dot}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm text-slate-700 ${!n.read ? "font-semibold" : "font-normal"}`}>
                          {n.text}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{n.time}</p>
                      </div>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                      )}
                    </button>
                  ))}
                </div>

                {/* All read state */}
                {unreadCount === 0 && (
                  <div className="px-4 py-6 text-center">
                    <p className="text-xs font-semibold text-slate-400">You&apos;re all caught up!</p>
                  </div>
                )}

              </div>
            )}
          </div>

          {/* Avatar */}
          <div
            title={userName}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold ml-1 cursor-pointer shadow-sm shadow-blue-500/20 hover:shadow-md hover:scale-105 transition-all duration-200"
          >
            {userInitial}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
