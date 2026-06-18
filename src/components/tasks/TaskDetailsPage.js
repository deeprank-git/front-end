"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getTaskById } from "../../lib/taskService";
import TaskDetailsPanel from "./TaskDetailsPanel";
import TaskChatRoom from "./TaskChatRoom";

const backRoute = {
  employee: "/employee/my-tasks",
  manager: "/manager/my-tasks",
};

// ─── Empty state ──────────────────────────────────────────────────────────────

const NotFound = ({ role, router }) => (
  <div className="h-full flex flex-col items-center justify-center text-center px-6">
    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    <h2 className="text-lg font-bold text-slate-800 mb-1">Task Not Found</h2>
    <p className="text-sm text-slate-500 max-w-xs mb-6">
      This task may have been deleted or moved. Please go back to the task list.
    </p>
    <button
      onClick={() => router.push(backRoute[role])}
      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Back to Tasks
    </button>
  </div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function TaskDetailsPage({ role }) {
  const params = useParams();
  const router = useRouter();
  const taskId = params?.taskId;

  const initialTask = getTaskById(taskId);
  const [task, setTask] = useState(initialTask);

  if (!task) {
    return <NotFound role={role} router={router} />;
  }

  return (
    <div className="flex flex-col animate-fade-in-up" style={{ height: "100%" }}>

      {/* ── Back bar ── */}
      <div className="shrink-0 flex items-center gap-3 px-5 py-3.5 border-b border-slate-100/80 bg-linear-to-r from-white via-blue-50/20 to-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <button
          onClick={() => router.push(backRoute[role])}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors group"
        >
          <svg
            className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Tasks
        </button>
        <span className="text-slate-300">·</span>
        <span className="text-sm text-slate-400 truncate max-w-75">{task.name}</span>
      </div>

      {/* ── Two-column workspace ── */}
      <div
        className="flex-1 min-h-0 divide-x divide-slate-200 flex "
        style={{ gridTemplateColumns: "420px 1fr" }}
      >
        {/* Left — Task Details */}
        <div className="overflow-y-auto bg-slate-50/50 w-[50%]">
          <TaskDetailsPanel
            task={task}
            onStatusChange={(newStatus) =>
              setTask((prev) => ({ ...prev, status: newStatus }))
            }
          />
        </div>

        {/* Right — Chat Room */}
        <div className="overflow-hidden flex flex-col bg-white w-[50%]">
          <TaskChatRoom taskId={taskId} task={task} role={role} />
        </div>
      </div>

    </div>
  );
}
