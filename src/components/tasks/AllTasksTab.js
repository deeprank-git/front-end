"use client";

import { useState, useMemo, useEffect } from "react";
import { allTasks, allProjects, employeeAssignedProjects } from "../../data/tasks";

// ─── Style maps (mirrors the rest of the task UI) ─────────────────────────────

const statusStyle = {
  ASSIGNED: "bg-blue-50 text-blue-600 border border-blue-200",
  "IN PROGRESS": "bg-cyan-50 text-cyan-600 border border-cyan-200",
  "PENDING REVIEW": "bg-yellow-50 text-yellow-600 border border-yellow-200",
  COMPLETED: "bg-green-50 text-green-600 border border-green-200",
};

const priorityStyle = {
  HIGH: { dot: "bg-red-500", text: "text-red-500" },
  MEDIUM: { dot: "bg-yellow-400", text: "text-yellow-500" },
  LOW: { dot: "bg-blue-400", text: "text-blue-500" },
};

// ─── Atoms ────────────────────────────────────────────────────────────────────

const avatarColor = (name) => {
  const colors = ["bg-blue-500", "bg-purple-500", "bg-cyan-500", "bg-green-500", "bg-rose-500", "bg-orange-500"];
  return colors[(name || "?").charCodeAt(0) % colors.length];
};

const initials = (name) =>
  (name || "?").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

const Avatar = ({ name, size = "w-7 h-7" }) => (
  <div className={`${size} ${avatarColor(name)} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
    {initials(name)}
  </div>
);

const StatusBadge = ({ status }) => (
  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${statusStyle[status] ?? "bg-slate-100 text-slate-600"}`}>
    {status}
  </span>
);

const ProgressBar = ({ value }) => (
  <div className="flex items-center gap-2 min-w-[80px]">
    <div className="flex-1 bg-slate-200 rounded-full h-1.5">
      <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${value}%` }} />
    </div>
    <span className="text-xs text-slate-500 w-6 text-right">{value}%</span>
  </div>
);

// ─── Project Filter Dropdown ──────────────────────────────────────────────────

const ProjectFilter = ({ projects, selected, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 hover:border-slate-300 transition-colors min-w-[176px] justify-between shadow-sm"
      >
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M6 12h12M9 17h6" />
          </svg>
          <span className="font-medium truncate">{selected ?? "All Projects"}</span>
        </div>
        <svg className={`w-3.5 h-3.5 text-slate-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-full min-w-[200px] rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
            <button
              onClick={() => { onChange(null); setOpen(false); }}
              className={`w-full flex items-center px-3 py-2.5 text-sm text-left transition-colors ${selected == null ? "bg-blue-50 text-blue-600 font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
            >
              All Projects
            </button>
            {projects.map((proj) => (
              <button
                key={proj}
                onClick={() => { onChange(proj); setOpen(false); }}
                className={`w-full flex items-center px-3 py-2.5 text-sm text-left transition-colors ${selected === proj ? "bg-blue-50 text-blue-600 font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
              >
                {proj}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ─── Read-Only Task Detail Drawer ─────────────────────────────────────────────

const TaskDetailDrawer = ({ task, onClose }) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 10);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => { setAnimate(false); setTimeout(onClose, 300); };
  const p = priorityStyle[task.priority] ?? priorityStyle.MEDIUM;

  return (
    <div className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${animate ? "opacity-100" : "opacity-0"}`}>
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={handleClose} />

      <div className={`relative h-full w-full max-w-md bg-white shadow-2xl border-l border-slate-100 flex flex-col transform transition-transform duration-300 ease-out ${animate ? "translate-x-0" : "translate-x-full"}`}>

        {/* Header */}
        <div className="flex items-start justify-between px-8 py-6 border-b border-slate-100 flex-shrink-0">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                VIEW ONLY
              </span>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md truncate">{task.project}</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 leading-snug">{task.name}</h2>
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">

          {/* Status & Priority */}
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status={task.status} />
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${p.dot}`} />
              <span className={`text-xs font-bold ${p.text}`}>{task.priority}</span>
            </div>
          </div>

          {/* Progress */}
          <div>
            <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Progress</p>
            <ProgressBar value={task.progress} />
          </div>

          {/* Assignment */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-1.5">Assigned To</p>
              <div className="flex items-center gap-2">
                <Avatar name={task.assignedTo} size="w-6 h-6" />
                <span className="text-sm text-slate-700">{task.assignedTo}</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-1.5">Assigned By</p>
              <div className="flex items-center gap-2">
                <Avatar name={task.assignedBy} size="w-6 h-6" />
                <span className="text-sm text-slate-700">{task.assignedBy}</span>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            {task.startDate && (
              <div>
                <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-1">Start Date</p>
                <p className="text-sm text-slate-700">{task.startDate}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-1">Due Date</p>
              <p className="text-sm font-semibold text-slate-700">{task.fullDueDate ?? task.dueDate}</p>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <div>
              <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Description</p>
              <p className="text-sm text-slate-600 leading-relaxed">{task.description}</p>
            </div>
          )}

          {/* Tags */}
          {task.tags?.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {task.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Attachments */}
          {task.attachments?.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Attachments</p>
              <div className="space-y-2">
                {task.attachments.map((att) => (
                  <div key={att.name} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate">{att.name}</p>
                      <p className="text-xs text-slate-400">{att.date} · {att.size}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer — read-only notice, no action buttons */}
        <div className="px-8 py-4 border-t border-slate-100 flex-shrink-0 bg-slate-50/60">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Read-only view. Switch to your personal tabs to manage tasks.
          </div>
        </div>

      </div>
    </div>
  );
};

// ─── All Tasks Tab ────────────────────────────────────────────────────────────

export default function AllTasksTab({ role }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  // Manager sees all projects; employee sees only the projects they are part of.
  const availableProjects = role === "manager" ? allProjects : employeeAssignedProjects;

  const filteredTasks = useMemo(() => {
    const base = role === "manager"
      ? allTasks
      : allTasks.filter((t) => employeeAssignedProjects.includes(t.project));

    return selectedProject
      ? base.filter((t) => t.project === selectedProject)
      : base;
  }, [role, selectedProject]);

  return (
    <div>
      {selectedTask && (
        <TaskDetailDrawer task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            View Only
          </span>
          <span className="text-xs text-slate-400">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? "s" : ""}
          </span>
        </div>
        <ProjectFilter
          projects={availableProjects}
          selected={selectedProject}
          onChange={setSelectedProject}
        />
      </div>

      {/* Read-only table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Task</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Project</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Assigned To</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Priority</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Status</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Due Date</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <p className="text-sm text-slate-400 font-medium">No tasks found for this project.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredTasks.map((task) => {
                const p = priorityStyle[task.priority] ?? priorityStyle.MEDIUM;
                return (
                  <tr
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className="hover:bg-blue-50/30 transition-all duration-150 cursor-pointer group"
                  >
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{task.name}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md whitespace-nowrap">{task.project}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={task.assignedTo} />
                        <span className="text-sm text-slate-700">{task.assignedTo}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${p.dot}`} />
                        <span className={`text-xs font-bold ${p.text}`}>{task.priority}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4"><StatusBadge status={task.status} /></td>
                    <td className="px-4 py-4 text-sm text-slate-600 whitespace-nowrap">{task.dueDate}</td>
                    <td className="px-4 py-4"><ProgressBar value={task.progress} /></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
