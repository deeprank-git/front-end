"use client";

import { useState } from "react";
import { updateTaskStatus } from "../../lib/taskService";

// ─── Shared style maps ─────────────────────────────────────────────────────────

const statusStyle = {
  ASSIGNED: "bg-blue-50 text-blue-600 border border-blue-200",
  "IN PROGRESS": "bg-cyan-50 text-cyan-600 border border-cyan-200",
  "PENDING REVIEW": "bg-yellow-50 text-yellow-600 border border-yellow-200",
  COMPLETED: "bg-green-50 text-green-600 border border-green-200",
};

const priorityStyle = {
  HIGH: {
    dot: "bg-red-500",
    text: "text-red-500",
    badge: "bg-red-50 text-red-600 border border-red-200",
  },
  MEDIUM: {
    dot: "bg-yellow-400",
    text: "text-yellow-500",
    badge: "bg-yellow-50 text-yellow-600 border border-yellow-200",
  },
  LOW: {
    dot: "bg-blue-400",
    text: "text-blue-500",
    badge: "bg-blue-50 text-blue-600 border border-blue-200",
  },
};

const statusPills = [
  { label: "In Progress", value: "IN PROGRESS" },
  { label: "Submit for Review", value: "PENDING REVIEW" },
  { label: "Mark Complete", value: "COMPLETED" },
];

// ─── Atoms ────────────────────────────────────────────────────────────────────

const avatarColor = (name) => {
  const colors = [
    "bg-blue-500", "bg-purple-500", "bg-cyan-500",
    "bg-green-500", "bg-rose-500", "bg-orange-500", "bg-indigo-500",
  ];
  return colors[(name || "?").charCodeAt(0) % colors.length];
};

const initials = (name) =>
  (name || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const Avatar = ({ name, size = "w-8 h-8" }) => (
  <div
    className={`${size} ${avatarColor(name)} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
  >
    {initials(name)}
  </div>
);

const StatusBadge = ({ status }) => (
  <span
    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
      statusStyle[status] ?? "bg-slate-100 text-slate-600"
    }`}
  >
    {status}
  </span>
);

const Section = ({ title, children }) => (
  <div className="rounded-xl bg-white border border-slate-100 shadow-sm overflow-hidden animate-fade-in-up transition-shadow duration-200 hover:shadow-md">
    <div className="px-4 py-2.5 border-b border-slate-50 bg-gradient-to-r from-slate-50 to-white">
      <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">{title}</p>
    </div>
    <div className="px-4 py-4">{children}</div>
  </div>
);

const FileIcon = () => (
  <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
);

// ─── Progress bar ─────────────────────────────────────────────────────────────

const ProgressBar = ({ value }) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <p className="text-xs text-slate-500">Completion</p>
      <p className="text-xs font-bold text-slate-700">{value}%</p>
    </div>
    <div className="w-full bg-slate-100 rounded-full h-2">
      <div
        className="shimmer-bar h-2 rounded-full transition-all duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

// ─── Main panel ───────────────────────────────────────────────────────────────

export default function TaskDetailsPanel({ task, onStatusChange }) {
  const [currentStatus, setCurrentStatus] = useState(task.status);
  const [toast, setToast] = useState(null);

  const p = priorityStyle[task.priority] ?? priorityStyle.MEDIUM;
  const isAssignedToMe = task.type === "assigned-to-me";

  const handleStatusUpdate = (newStatus) => {
    setCurrentStatus(newStatus);
    updateTaskStatus(task.id, newStatus);
    onStatusChange?.(newStatus);

    const labels = {
      "IN PROGRESS": "Task marked as In Progress",
      "PENDING REVIEW": "Task submitted for Review",
      COMPLETED: "Task marked as Complete",
    };
    setToast(labels[newStatus] ?? "Status updated");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-xl animate-fade-in-up">
          <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          {toast}
        </div>
      )}

      <div className="p-5 space-y-3">

        {/* ── Task header ── */}
        <div className="rounded-xl bg-white border border-slate-100 shadow-sm p-4">
          {task.project && (
            <p className="text-[10px] font-bold text-cyan-600 tracking-widest uppercase mb-1">
              {task.project}
            </p>
          )}
          <h2 className="text-base font-bold text-slate-900 leading-snug mb-3">{task.name}</h2>
          <div className="flex flex-wrap gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${p.badge}`}>
              {task.priority} PRIORITY
            </span>
            <StatusBadge status={currentStatus} />
          </div>
        </div>

        {/* ── Task Information ── */}
        <Section title="Task Information">
          <p className="text-sm text-slate-600 leading-relaxed">{task.description}</p>

          {/* Tags */}
          {task.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {task.tags.map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-semibold">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </Section>

        {/* ── Timeline ── */}
        <Section title="Timeline">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mb-1">Start Date</p>
              <p className="text-sm font-semibold text-slate-700">{task.startDate ?? "—"}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mb-1">Due Date</p>
              <p className="text-sm font-semibold text-cyan-600">{task.fullDueDate ?? task.dueDate ?? "—"}</p>
            </div>
          </div>
        </Section>

        {/* ── Assignment ── */}
        <Section title="Assignment">
          <div className="space-y-3">
            {task.assignedBy && (
              <div className="flex items-center gap-3">
                <Avatar name={task.assignedBy} />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">Assigned By</p>
                  <p className="text-sm font-semibold text-slate-800">{task.assignedBy}</p>
                </div>
              </div>
            )}
            {task.assignedTo && (
              <div className="flex items-center gap-3">
                <Avatar name={task.assignedTo} />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide">Assigned To</p>
                  <p className="text-sm font-semibold text-slate-800">{task.assignedTo}</p>
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* ── Progress ── */}
        {typeof task.progress === "number" && (
          <Section title="Progress">
            <ProgressBar value={task.progress} />
          </Section>
        )}

        {/* ── Task Actions (status update — only for assignee on unlocked tasks) ── */}
        {isAssignedToMe && !task.locked && (
          <Section title="Task Actions">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 mb-2">Update your progress status</p>
              <div className="flex flex-col gap-2">
                {statusPills.map(({ label, value }) => (
                  <button
                    key={value}
                    onClick={() => handleStatusUpdate(value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all duration-200 text-left flex items-center gap-2 hover:-translate-y-0.5 ${
                      currentStatus === value
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 hover:shadow-sm"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      value === "IN PROGRESS" ? "bg-cyan-400" :
                      value === "PENDING REVIEW" ? "bg-yellow-400" : "bg-green-400"
                    } ${currentStatus === value ? "!bg-white/80" : ""}`} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </Section>
        )}

        {/* ── Attachments ── */}
        <Section title="Attachments">
          {!task.attachments || task.attachments.length === 0 ? (
            <div className="flex flex-col items-center py-4 text-center">
              <svg className="w-8 h-8 text-slate-300 mb-2" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
              </svg>
              <p className="text-xs text-slate-400">No attachments yet.</p>
              <button className="mt-2 text-xs font-semibold text-blue-600 hover:underline">
                + Upload Files
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {task.attachments.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <FileIcon />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{file.name}</p>
                    <p className="text-xs text-slate-400">{file.date} · {file.size}</p>
                  </div>
                  <svg className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
              ))}
              <button className="mt-1 text-xs font-semibold text-blue-600 hover:underline">
                + Upload Files
              </button>
            </div>
          )}
        </Section>

        {/* ── Last activity ── */}
        {task.lastActivity && (
          <p className="text-[11px] text-slate-400 text-center font-medium pb-2">
            Last activity: {task.lastActivity}
          </p>
        )}
      </div>
    </div>
  );
}
