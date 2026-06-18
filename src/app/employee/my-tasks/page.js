"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "../../../components/NotificationContext";
import { assignedToMeTasks, assignedByMeTasks } from "../../../data/tasks";
import { registerTask } from "../../../lib/taskService";
import AllTasksTab from "../../../components/tasks/AllTasksTab";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const initials = (name) =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

const avatarColor = (name) => {
  const colors = ["bg-blue-500", "bg-purple-500", "bg-cyan-500", "bg-green-500", "bg-rose-500", "bg-orange-500"];
  return colors[name.charCodeAt(0) % colors.length];
};

const statusStyle = {
  "ASSIGNED": "bg-blue-50 text-blue-600 border border-blue-200",
  "IN PROGRESS": "bg-cyan-50 text-cyan-600 border border-cyan-200",
  "PENDING REVIEW": "bg-yellow-50 text-yellow-600 border border-yellow-200",
  "COMPLETED": "bg-green-50 text-green-600 border border-green-200",
};

const priorityStyle = {
  HIGH: { dot: "bg-red-500", text: "text-red-500", badge: "bg-red-50 text-red-600 border border-red-200" },
  MEDIUM: { dot: "bg-yellow-400", text: "text-yellow-500", badge: "bg-yellow-50 text-yellow-600 border border-yellow-200" },
  LOW: { dot: "bg-blue-400", text: "text-blue-500", badge: "bg-blue-50 text-blue-600 border border-blue-200" },
};

// ─── Atoms ────────────────────────────────────────────────────────────────────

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

// ─── Assign New Task Modal ────────────────────────────────────────────────────

const priorityOptions = [
  { label: "High", dot: "bg-red-500" },
  { label: "Medium", dot: "bg-yellow-400" },
  { label: "Low", dot: "bg-blue-400" },
];

const employeeList = ["Alex Rivera", "Sarah Chen", "Jordan Smith", "Lisa Miller", "Marcus Wright", "Kyle B."];

const AssignNewTaskModal = ({ onClose, onAssign }) => {
  const [assignees, setAssignees] = useState([]);
  const [search, setSearch] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("2024-10-24");
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 10);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => { setAnimate(false); setTimeout(onClose, 300); };

  const suggestions = employeeList.filter(
    (e) => e.toLowerCase().includes(search.toLowerCase()) && !assignees.includes(e)
  );

  const addAssignee = (name) => { setAssignees([...assignees, name]); setSearch(""); };
  const removeAssignee = (name) => setAssignees(assignees.filter((a) => a !== name));
  const currentDot = priorityOptions.find((p) => p.label === priority)?.dot ?? "bg-yellow-400";

  const handleSubmit = () => {
    const errs = {};
    if (assignees.length === 0) errs.assignees = "Please select at least one employee.";
    if (!taskTitle.trim()) errs.taskTitle = "Task title is required.";
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    onAssign({
      id: `abm-${Date.now()}`,
      type: "assigned-by-me",
      name: taskTitle.trim(),
      assignedTo: assignees[0],
      assignedBy: "Adrian Cole",
      priority: priority.toUpperCase(),
      status: "ASSIGNED",
      dueDate: formatDate(dueDate),
      startDate: formatDate(new Date().toISOString()),
      fullDueDate: formatDate(dueDate),
      lastUpdate: "Just now",
      lastActivity: "Just now",
      progress: 0,
      locked: false,
      description: description.trim() || "No description provided.",
      attachments: [],
      tags: [],
    });
  };

  return (
    <div className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${animate ? "opacity-100" : "opacity-0"}`}>
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={handleClose} />
      <div className={`relative h-full w-full max-w-md bg-white shadow-2xl border-l border-slate-100 flex flex-col transform transition-transform duration-300 ease-out ${animate ? "translate-x-0" : "translate-x-full"}`}>

        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 flex-shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900">Assign New Task</h2>
            <p className="text-xs text-slate-400 mt-0.5">Fill in the details below</p>
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assign To</label>
            <div className="flex flex-wrap items-center gap-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all">
              {assignees.map((name) => (
                <span key={name} className="flex items-center gap-1 bg-cyan-100 text-cyan-700 text-xs font-semibold px-2 py-1 rounded-lg">
                  <span className={`w-3 h-3 rounded-full ${avatarColor(name)} flex-shrink-0`} />
                  {name}
                  <button onClick={() => removeAssignee(name)} className="ml-0.5 hover:text-cyan-900">×</button>
                </span>
              ))}
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={assignees.length === 0 ? "Search employee by name..." : ""}
                className="flex-1 min-w-[140px] text-sm outline-none placeholder-slate-400"
              />
            </div>
            {search && suggestions.length > 0 && (
              <div className="mt-1 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
                {suggestions.map((e) => (
                  <button key={e} onClick={() => addAssignee(e)} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left">
                    <span className={`w-5 h-5 rounded-full ${avatarColor(e)} flex items-center justify-center text-white text-xs font-bold`}>{e[0]}</span>
                    {e}
                  </button>
                ))}
              </div>
            )}
            {errors.assignees && <p className="mt-1 text-xs text-red-500">{errors.assignees}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Task Title</label>
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Enter task title..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
            {errors.taskTitle && <p className="mt-1 text-xs text-red-500">{errors.taskTitle}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Task Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task in detail..."
              rows={4}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Priority</label>
              <button
                type="button"
                onClick={() => setPriorityOpen(!priorityOpen)}
                className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${currentDot}`} />
                  {priority}
                </div>
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
              </button>
              {priorityOpen && (
                <div className="absolute z-10 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
                  {priorityOptions.map((opt) => (
                    <button key={opt.label} onClick={() => { setPriority(opt.label); setPriorityOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 text-left">
                      <span className={`w-2 h-2 rounded-full ${opt.dot}`} />{opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>
          </div>
        </div>

        <div className="px-8 py-5 border-t border-slate-100 flex flex-col gap-3 bg-white flex-shrink-0">
          <button onClick={handleSubmit} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm cursor-pointer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            Assign Task
          </button>
          <button onClick={handleClose} className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
};

// ─── Assigned to Me Tab ───────────────────────────────────────────────────────

const AssignedToMe = () => {
  const router = useRouter();
  const tasks = assignedToMeTasks;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
      <table className="w-full text-sm min-w-[700px]">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Task Name</th>
            <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Status</th>
            <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Project</th>
            <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Assigned By</th>
            <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Due Date</th>
            <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Progress</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <tr
              key={task.id}
              onClick={() => router.push(`/employee/my-tasks/${task.id}`)}
              className="hover:bg-blue-50/30 transition-all duration-150 cursor-pointer group"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  {task.locked ? (
                    <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-slate-300 flex-shrink-0 group-hover:border-blue-400 transition-colors" />
                  )}
                  <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{task.name}</span>
                </div>
              </td>
              <td className="px-4 py-4"><StatusBadge status={task.status} /></td>
              <td className="px-4 py-4 text-sm text-slate-500">{task.project}</td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  <Avatar name={task.assignedBy} />
                  <span className="text-sm text-slate-700">{task.assignedBy}</span>
                </div>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span className={`text-sm font-semibold ${task.dueDate === "Oct 24" || task.dueDate === "Oct 20" ? "text-red-500" : "text-slate-700"}`}>{task.dueDate}</span>
                </div>
              </td>
              <td className="px-4 py-4"><ProgressBar value={task.progress} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ─── Assigned by Me Tab ───────────────────────────────────────────────────────

const AssignedByMe = () => {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [tasks, setTasks] = useState(assignedByMeTasks);
  const { addNotification } = useNotifications() ?? {};

  const handleAssign = (task) => {
    registerTask(task);
    setTasks((prev) => [task, ...prev]);
    setModalOpen(false);
    addNotification?.(`Task "${task.name}" assigned to ${task.assignedTo}`, "bg-purple-500");
  };

  return (
    <div>
      {modalOpen && <AssignNewTaskModal onClose={() => setModalOpen(false)} onAssign={handleAssign} />}
      <div className="flex items-center justify-end mb-4">
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-md shadow-blue-500/15 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-200">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          Assign New Task
        </button>
      </div>
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-100 bg-gradient-to-r from-slate-50/80 to-white">
              <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Task Title</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Assigned To</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Priority</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Status</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Due Date</th>
              <th className="text-left px-4 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Last Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const p = priorityStyle[task.priority];
              return (
                <tr
                  key={task.id}
                  onClick={() => router.push(`/employee/my-tasks/${task.id}`)}
                  className="hover:bg-blue-50/30 transition-all duration-150 cursor-pointer group"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${p.dot}`} />
                      <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{task.name}</span>
                    </div>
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
                  <td className="px-4 py-4 text-sm text-slate-600">{task.dueDate}</td>
                  <td className="px-4 py-4 text-xs text-slate-400">{task.lastUpdate}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

export const TasksContent = () => {
  const [tab, setTab] = useState("assigned-to-me");
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gradient">My Tasks</h2>
        <p className="text-sm text-slate-500 mt-0.5">Manage and monitor your tasks across all projects.</p>
      </div>
      <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
        <button onClick={() => setTab("assigned-to-me")} className={`whitespace-nowrap px-4 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${tab === "assigned-to-me" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          Assigned to Me
        </button>
        <button onClick={() => setTab("assigned-by-me")} className={`whitespace-nowrap px-4 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${tab === "assigned-by-me" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          Assigned by Me
        </button>
        <button onClick={() => setTab("all-tasks")} className={`whitespace-nowrap px-4 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${tab === "all-tasks" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          All Tasks
        </button>
      </div>
      {tab === "assigned-to-me" && <AssignedToMe />}
      {tab === "assigned-by-me" && <AssignedByMe />}
      {tab === "all-tasks" && <AllTasksTab role="employee" />}
    </div>
  );
};

const MyTasksPage = () => <TasksContent />;
export default MyTasksPage;
