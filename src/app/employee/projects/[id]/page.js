"use client";

import { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ProjectChatRoom from "@/components/ProjectChatRoom";

// Re-defining data here to ensure routing isolation and clean building in Next.js
const ONGOING = [
  {
    id: 1,
    name: "VisionOS Spatial Mapping",
    status: "ACTIVE",
    priority: "High",
    description: "Optimizing the depth-perception engine for next-gen spatial computing hardware.",
    fullDescription:
      "A comprehensive overhaul of the spatial mapping engine to improve low-light performance and object occlusion accuracy. This initiative focuses on the core sensor fusion pipeline for next-generation hardware deployments.",
    tasksTotal: 12,
    tasksDone: 4,
    startDate: "Oct 01, 2024",
    dueDate: "Nov 14, 2024",
    rawDue: "2024-11-14",
    members: [
      { name: "Sarah K.", color: "bg-blue-500" },
      { name: "Alex M.", color: "bg-purple-500" },
      { name: "Jordan D.", color: "bg-emerald-500" },
      { name: "Chen W.", color: "bg-orange-500" },
      { name: "Priya S.", color: "bg-pink-500" },
    ],
    myTasks: [
      { name: "Initial Sensor Calibration Tests", status: "Completed", done: true },
      { name: "Optimize Low-Light Raycasting", status: "In Progress", done: false },
      { name: "Occlusion Accuracy Audit", status: "Pending", done: false },
    ],
  },
  {
    id: 2,
    name: "Quantum Ledger Sync",
    status: "ACTIVE",
    priority: "Medium",
    description: "Implementing distributed synchronization protocols for real-time ledger consistency.",
    fullDescription:
      "Designing and implementing a fault-tolerant distributed sync layer that ensures real-time ledger consistency across multi-region deployments. The project covers protocol design, conflict resolution, and latency optimization for financial-grade reliability.",
    tasksTotal: 24,
    tasksDone: 18,
    startDate: "Sep 15, 2024",
    dueDate: "Dec 02, 2024",
    rawDue: "2024-12-02",
    members: [
      { name: "Alex M.", color: "bg-purple-500" },
      { name: "Jordan D.", color: "bg-emerald-500" },
    ],
    myTasks: [
      { name: "Protocol Design Document", status: "Completed", done: true },
      { name: "Multi-region Sync Layer", status: "Completed", done: true },
      { name: "Conflict Resolution Engine", status: "In Progress", done: false },
      { name: "Latency Benchmarking", status: "Pending", done: false },
    ],
  },
  {
    id: 3,
    name: "Neural Interface v2",
    status: "DELAYED",
    priority: "High",
    description: "Refining the low-latency brain-computer interface (BCI) signal processing pipeline.",
    fullDescription:
      "Advancing the second generation of the neural interface platform with focus on reducing signal acquisition latency below 10ms. The scope includes hardware driver optimization, firmware updates, and integration with the existing BCI SDK ecosystem.",
    tasksTotal: 10,
    tasksDone: 2,
    startDate: "Aug 20, 2024",
    dueDate: "Nov 28, 2024",
    rawDue: "2024-11-28",
    members: [
      { name: "Sarah K.", color: "bg-blue-500" },
      { name: "Chen W.", color: "bg-orange-500" },
      { name: "Priya S.", color: "bg-pink-500" },
      { name: "Marcus W.", color: "bg-red-500" },
    ],
    myTasks: [
      { name: "Hardware Driver Audit", status: "Completed", done: true },
      { name: "Firmware Latency Patch", status: "In Progress", done: false },
      { name: "SDK Integration Tests", status: "Pending", done: false },
    ],
  },
  {
    id: 4,
    name: "Ethereal UI Kit",
    status: "ACTIVE",
    priority: "Low",
    description: "Developing a comprehensive component library focused on accessibility and motion design.",
    fullDescription:
      "Building a production-ready design system and component library for internal and external product surfaces. The kit targets WCAG 2.2 AA compliance, full dark-mode support, and fluid micro-animations to elevate the overall product experience.",
    tasksTotal: 50,
    tasksDone: 45,
    startDate: "Jul 01, 2024",
    dueDate: "Jan 15, 2025",
    rawDue: "2025-01-15",
    members: [
      { name: "Jordan D.", color: "bg-emerald-500" },
    ],
    myTasks: [
      { name: "Core Component Set", status: "Completed", done: true },
      { name: "Dark Mode Tokens", status: "Completed", done: true },
      { name: "Motion Design System", status: "Completed", done: true },
      { name: "Accessibility Audit", status: "In Progress", done: false },
      { name: "Documentation Site", status: "Pending", done: false },
    ],
  },
];

const COMPLETED_PROJECTS = [
  {
    id: 5,
    name: "Analytics Dashboard v3",
    status: "COMPLETED",
    priority: "Medium",
    description: "Redesigned analytics suite with real-time filtering and CSV/PDF export capabilities.",
    fullDescription:
      "Full redesign of the analytics platform covering new chart types, real-time data filtering, CSV/PDF export pipelines, and a unified metrics API. Delivered on schedule with zero critical post-launch issues.",
    tasksTotal: 20,
    tasksDone: 20,
    startDate: "Jun 01, 2024",
    dueDate: "Sep 30, 2024",
    rawDue: "2024-09-30",
    members: [
      { name: "Sarah K.", color: "bg-blue-500" },
      { name: "Alex M.", color: "bg-purple-500" },
    ],
    myTasks: [
      { name: "New Chart Component Library", status: "Completed", done: true },
      { name: "Real-time Filter Engine", status: "Completed", done: true },
      { name: "Export Module (CSV/PDF)", status: "Completed", done: true },
      { name: "Metrics API Unification", status: "Completed", done: true },
    ],
  },
  {
    id: 6,
    name: "Onboarding Flow Revamp",
    status: "COMPLETED",
    priority: "Low",
    description: "Streamlined the new-user onboarding experience to cut time-to-value by 40%.",
    fullDescription:
      "Redesigned the entire new-user onboarding sequence — from sign-up to first meaningful action — reducing friction with smart defaults, inline guidance, and a progress indicator. Average completion rate increased from 52% to 89% post-launch.",
    tasksTotal: 15,
    tasksDone: 15,
    startDate: "May 10, 2024",
    dueDate: "Aug 20, 2024",
    rawDue: "2024-08-20",
    members: [
      { name: "Priya S.", color: "bg-pink-500" },
      { name: "Jordan D.", color: "bg-emerald-500" },
      { name: "Kyle B.", color: "bg-teal-500" },
    ],
    myTasks: [
      { name: "UX Flow Audit", status: "Completed", done: true },
      { name: "Smart Defaults Module", status: "Completed", done: true },
      { name: "Progress Indicator UI", status: "Completed", done: true },
      { name: "A/B Test & Rollout", status: "Completed", done: true },
    ],
  },
];

const priorityCfg = {
  High: { bg: "bg-red-50", text: "text-red-500" },
  Medium: { bg: "bg-yellow-50", text: "text-yellow-600" },
  Low: { bg: "bg-blue-50", text: "text-blue-600" },
};

const taskStatusCfg = {
  "Completed": { text: "text-blue-600" },
  "In Progress": { text: "text-blue-500" },
  "Pending": { text: "text-slate-400" },
};

export default function EmployeeProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  // Find project
  const initialProject = useMemo(() => {
    const combined = [...ONGOING, ...COMPLETED_PROJECTS];
    return combined.find((p) => String(p.id) === String(id));
  }, [id]);

  if (!initialProject) {
    return (
      <div className="p-8 text-center text-slate-500">
        <h2 className="text-lg font-bold">Project Not Found</h2>
        <p className="text-sm mt-1">The requested project ID does not exist.</p>
        <button
          onClick={() => router.push("/employee/projects")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  // Manage tasks locally to enable interactive checking
  const [tasks, setTasks] = useState(() =>
    initialProject.myTasks.map((t) => ({ ...t, _orig: t.status }))
  );

  const tasksDone = tasks.filter((t) => t.done).length;
  // Account for other team members' tasks that are already included in total project numbers
  const otherTasksDone = initialProject.tasksDone - initialProject.myTasks.filter(t => t.status === "Completed").length;
  const projectTasksDone = Math.max(0, otherTasksDone) + tasksDone;
  const progress = Math.min(100, Math.round((projectTasksDone / initialProject.tasksTotal) * 100));
  const pc = priorityCfg[initialProject.priority] ?? priorityCfg.Medium;

  const toggleTask = (i) => {
    setTasks((prev) =>
      prev.map((t, idx) => {
        if (idx !== i) return t;
        const nowDone = !t.done;
        return { ...t, done: nowDone, status: nowDone ? "Completed" : t._orig };
      })
    );
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Top action row */}
      <div className="flex items-center justify-between pb-2">
        <button
          onClick={() => router.push("/employee/projects")}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 text-xs font-semibold shadow-sm transition"
        >
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to Projects
        </button>
        <span className="text-xs font-bold text-slate-400">PROJECT DASHBOARD</span>
      </div>

      {/* Split-Screen Layout wrapper inside the blue container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-14rem)] min-h-[550px]">
        
        {/* Left Side: Project details card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between overflow-y-auto space-y-6">
          <div className="space-y-6">
            
            {/* Header info */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-3.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 leading-tight">{initialProject.name}</h2>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${pc.bg} ${pc.text}`}>
                    • {initialProject.priority} Priority
                  </span>
                </div>
              </div>
            </div>

            {/* Description & window grid */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 pt-2">
              <div className="sm:col-span-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Description</p>
                <p className="text-xs text-slate-600 leading-relaxed">{initialProject.fullDescription}</p>
              </div>
              
              <div className="sm:col-span-2 space-y-3.5">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Timeline</p>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
                      </svg>
                      <div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Start Date</p>
                        <p className="text-xs font-semibold text-slate-700">{initialProject.startDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-blue-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
                      </svg>
                      <div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Due Date</p>
                        <p className="text-xs font-semibold text-blue-600">{initialProject.dueDate}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Overall Progress */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Overall Progress</p>
                <span className="text-xl font-black text-blue-600">{progress}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* My Tasks & Team Members split */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 border-t border-slate-100 pt-4">
              <div className="sm:col-span-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">My Tasks in this Project</p>
                <div className="space-y-1">
                  {tasks.map((task, i) => {
                    const tc = taskStatusCfg[task.status] ?? taskStatusCfg["Pending"];
                    return (
                      <div
                        key={i}
                        onClick={() => toggleTask(i)}
                        className="flex items-center gap-3 px-2 py-2 rounded-xl cursor-pointer hover:bg-slate-50 active:bg-slate-100 transition-colors group"
                      >
                        <div className={`w-4 h-4 rounded flex-shrink-0 border-2 flex items-center justify-center transition-all duration-200 ${task.done ? "bg-blue-600 border-blue-600" : "border-slate-300 group-hover:border-blue-400"}`}>
                          {task.done && (
                            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className={`text-xs flex-1 leading-snug transition-colors ${task.done ? "text-slate-400 line-through" : "text-slate-700 font-semibold group-hover:text-slate-900"}`}>
                          {task.name}
                        </span>
                        <span className={`text-[10px] font-bold flex-shrink-0 ${tc.text}`}>{task.status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Team Members</p>
                <div className="flex flex-wrap gap-x-3.5 gap-y-3">
                  {initialProject.members.map((m, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className={`w-8 h-8 rounded-full ${m.color} flex items-center justify-center text-white text-[11px] font-extrabold shadow-sm`}>
                        {m.name[0]}
                      </div>
                      <span className="text-[9px] text-slate-500 font-semibold text-center leading-tight">{m.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Chat Room */}
        <div className="h-full">
          <ProjectChatRoom
            projectId={initialProject.id}
            userRole="employee"
            userName="Adrian Cole"
            members={initialProject.members}
          />
        </div>

      </div>
    </div>
  );
}
