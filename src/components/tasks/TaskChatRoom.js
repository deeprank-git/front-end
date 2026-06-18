"use client";

import { useState, useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import { getChatByTaskId, sendMessage } from "../../lib/taskService";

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

// Derives who the current user is and how to align their messages.
// employee-current → logged-in employee, assignee in "atm" tasks, assigner in "abm" tasks.
// manager-current  → logged-in manager, always the assigner.
const resolveCurrentUserId = (role, task) => {
  if (role === "manager") return "manager-current";
  // employee can be assigner (abm tasks) or assignee (atm tasks)
  return "employee-current";
};

export default function TaskChatRoom({ taskId, task, role }) {
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);
  const currentUserId = resolveCurrentUserId(role, task);

  const assigner = task?.assignedBy || "Manager";
  const assignee = task?.assignedTo || "Employee";

  useEffect(() => {
    setMessages(getChatByTaskId(taskId));
  }, [taskId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = ({ text, attachment }) => {
    const currentName =
      role === "manager"
        ? assigner
        : task?.type === "assigned-by-me"
        ? assigner
        : assignee;

    const newMsg = {
      id: `msg-${taskId}-${Date.now()}`,
      taskId,
      senderId: currentUserId,
      senderName: currentName,
      senderRole: role,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachment: attachment ?? null,
    };

    const updated = sendMessage(taskId, newMsg);
    setMessages([...updated]);
  };

  const participants = [
    { name: assigner, label: "Assigner" },
    { name: assignee, label: "Assignee" },
  ];

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-5 py-4 border-b border-blue-100/50 bg-gradient-to-r from-blue-50/90 to-indigo-50/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Task Discussion</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Assigned by: <span className="font-semibold text-slate-700">{assigner}</span>
            </p>
          </div>
        </div>

        {/* Participant avatars */}
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {participants.map((p) => (
              <div
                key={p.name}
                className={`w-7 h-7 rounded-full ring-2 ring-white ${avatarColor(p.name)} flex items-center justify-center text-[10px] font-bold text-white shadow-sm`}
                title={`${p.name} (${p.label})`}
              >
                {initials(p.name)}
              </div>
            ))}
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">
              2 Participants
            </p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-slate-50/30">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 animate-fade-in-up">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-3 hover:scale-110 transition-transform duration-200">
              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.92 1.786c-.082.095-.08.24-.015.322a.236.236 0 00.325.031c.826-.58 1.722-.847 2.502-.56.452.166.892.278 1.348.278z" />
              </svg>
            </div>
            <p className="text-sm font-bold text-slate-600">No messages yet</p>
            <p className="text-xs text-slate-400 mt-1">Start the discussion below.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === currentUserId}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        placeholder={`Message as ${
          role === "manager"
            ? assigner
            : task?.type === "assigned-by-me"
            ? assigner
            : assignee
        }…`}
      />
    </div>
  );
}
