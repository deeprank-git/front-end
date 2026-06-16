"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ProjectChatRoom from "@/components/ProjectChatRoom";
import AssignTaskModal from "@/components/AssignTaskModal";
import { getProjects, getEmployees } from "@/utils/localStorage";

const DEFAULT_PROJECTS = [
  {
    id: "p1",
    name: "Project Aethelgard",
    category: "Ongoing Projects",
    tag: "ACTIVE",
    tagColor: "bg-blue-50 text-blue-600 border-blue-200",
    description: "Next-gen spatial data processing for real-time asset tracking in distributed networks.",
    progress: 72,
    startDate: "Oct 12, 2025",
    dueDate: "Due Oct 24, 2026",
    lead: "S. Peterson",
    budget: "$1.4M",
    team: [
      { name: "Marcus", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80" },
      { name: "Sarah", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80" }
    ],
    tasks: [
      { title: "Core API Refactoring", team: "Marcus T.", priority: "High", status: "REVIEW", due: "Feb 14" },
      { title: "UX/UI Glass Design Polish", team: "Sarah J.", priority: "Medium", status: "PROGRESS", due: "Feb 18" }
    ]
  },
  {
    id: "p2",
    name: "Quantum Ledger",
    category: "Ongoing Projects",
    tag: "REVIEW",
    tagColor: "bg-amber-50 text-amber-600 border-amber-200",
    description: "Implementation of post-quantum cryptographic standards across global decentralized ledger nodes.",
    progress: 94,
    startDate: "Nov 01, 2025",
    dueDate: "Due Sep 12, 2026",
    lead: "E. Rodriguez",
    budget: "$850K",
    team: [
      { name: "David", avatar: "https://images.unsplash.com/photo-139893122415-993d6d53f2cb?w=80" }
    ],
    tasks: [
      { title: "Node Security Audit", team: "Elena R.", priority: "High", status: "COMPLETED", due: "Jan 10" }
    ]
  },
  {
    id: "p3",
    name: "Neural Bridge",
    category: "Ongoing Projects",
    tag: "ALPHA",
    tagColor: "bg-purple-50 text-purple-600 border-purple-200",
    description: "Cognitive assistance layer for industrial operation managers leveraging fine-tuned edge LLMs.",
    progress: 35,
    startDate: "Jan 15, 2026",
    dueDate: "Due Dec 05, 2026",
    lead: "M. Thorne",
    budget: "$2.1M",
    team: [
      { name: "Sarah", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80" },
      { name: "David", avatar: "https://images.unsplash.com/photo-139893122415-993d6d53f2cb?w=80" }
    ],
    tasks: []
  }
];

export default function ManagerProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [project, setProject] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAssignTaskOpen, setIsAssignTaskOpen] = useState(false);

  useEffect(() => {
    // Load projects
    const stored = getProjects();
    const formattedStored = stored.map(p => ({
      id: p.id,
      name: p.name,
      category: "Ongoing Projects",
      tag: "ACTIVE",
      tagColor: "bg-blue-50 text-blue-600 border-blue-200",
      description: p.description || "",
      progress: 0,
      startDate: p.startDate || new Date().toLocaleDateString(),
      dueDate: `Due ${p.dueDate || new Date().toLocaleDateString()}`,
      lead: "Team",
      budget: "$0",
      team: p.team || [],
      tasks: p.tasks || []
    }));

    const all = [...DEFAULT_PROJECTS, ...formattedStored];
    const found = all.find(p => String(p.id) === String(id));
    if (found) {
      setProject(found);
    }
    
    // Load employees for AssignTaskModal
    setEmployees(getEmployees());
    setIsHydrated(true);
  }, [id]);

  if (isHydrated && !project) {
    return (
      <div className="p-8 text-center text-slate-500">
        <h2 className="text-lg font-bold">Project Not Found</h2>
        <p className="text-sm mt-1">The requested project ID does not exist.</p>
        <button
          onClick={() => router.push("/manager/projects")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Top action row */}
      <div className="flex items-center justify-between pb-2">
        <button
          onClick={() => router.push("/manager/projects")}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 text-xs font-semibold shadow-sm transition"
        >
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to Projects
        </button>
        <span className="text-xs font-bold text-slate-400">PROJECT ADMINISTRATION</span>
      </div>

      {/* Split-Screen Layout wrapper inside the blue container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-14rem)] min-h-[550px]">
        
        {/* Left Side: Project details card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between overflow-y-auto space-y-5">
          <div className="space-y-5">
            
            {/* Header info */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl text-lg flex-shrink-0">📊</div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 leading-tight">{project.name}</h2>
                  <span className={`inline-flex items-center text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-1.5 border ${project.tagColor}`}>
                    {project.tag}
                  </span>
                </div>
              </div>
            </div>

            {/* Overview Section */}
            <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-100 space-y-2.5">
              <span className="text-[10px] font-bold text-blue-600 block tracking-wider uppercase">📋 Project Overview</span>
              <p className="text-xs text-slate-600 leading-relaxed">
                {project.description}
              </p>

              {/* Detail fields */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-[11px] border-t border-slate-200/40">
                <div>
                  <div className="text-slate-400 font-semibold uppercase tracking-wider">Start Date</div>
                  <div className="font-bold text-slate-700 mt-0.5">{project.startDate}</div>
                </div>
                <div>
                  <div className="text-slate-400 font-semibold uppercase tracking-wider">Due Date</div>
                  <div className="font-bold text-blue-600 mt-0.5">{project.dueDate.replace("Due ", "")}</div>
                </div>
                <div>
                  <div className="text-slate-400 font-semibold uppercase tracking-wider">Lead</div>
                  <div className="font-bold text-slate-700 mt-0.5">{project.lead}</div>
                </div>
                <div>
                  <div className="text-slate-400 font-semibold uppercase tracking-wider">Budget</div>
                  <div className="font-bold text-slate-800 mt-0.5">{project.budget}</div>
                </div>
              </div>
            </div>

            {/* Milestones & Tasks checklist */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Milestones & Tasks</h4>
                <button
                  onClick={() => setIsAssignTaskOpen(true)}
                  className="text-[11px] bg-blue-600 hover:bg-blue-700 font-bold text-white px-2.5 py-1 rounded-lg transition shadow-sm"
                >
                  + Add Task
                </button>
              </div>

              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 border-b border-slate-100 font-bold uppercase tracking-wider">
                      <th className="py-2.5 px-3">Task Title</th>
                      <th className="py-2.5 px-3">Team</th>
                      <th className="py-2.5 px-3">Priority</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 font-medium">
                    {project.tasks && project.tasks.length > 0 ? (
                      project.tasks.map((t, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition">
                          <td className="py-2 px-3 font-bold text-slate-800 truncate max-w-[120px]">{t.title}</td>
                          <td className="py-2 px-3 text-slate-500">{t.team}</td>
                          <td className="py-2 px-3">
                            <span className={t.priority === "High" ? "text-rose-500 font-bold" : "text-amber-500 font-bold"}>
                              {t.priority}
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            <span className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[9px] font-bold">
                              {t.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right text-slate-400">{t.due}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="py-6 text-center text-slate-400 italic">
                          No tasks assigned to this project.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Task distribution metrics & progress bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Stats */}
              <div className="border border-slate-100 rounded-xl p-3.5 bg-white shadow-sm space-y-2">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Task Distribution</h4>
                <div className="grid grid-cols-2 gap-2 text-center text-[10px]">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <div className="text-slate-400 uppercase">Total Tasks</div>
                    <div className="text-base font-extrabold text-slate-800 mt-0.5">14</div>
                  </div>
                  <div className="bg-emerald-50/30 p-2 rounded-lg border border-emerald-100/40">
                    <div className="text-emerald-600 uppercase">Completed</div>
                    <div className="text-base font-extrabold text-emerald-600 mt-0.5">9</div>
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div className="border border-slate-100 rounded-xl p-3.5 bg-white shadow-sm flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Current Progress</h4>
                  <div className="text-xl font-black text-slate-900">{project.progress}%</div>
                  <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${project.progress}%` }} />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Chat Room */}
        <div className="h-full">
          <ProjectChatRoom
            projectId={project.id}
            userRole="manager"
            userName="Manager"
            members={project.team}
          />
        </div>

      </div>

      {/* Assign Task Modal */}
      {isAssignTaskOpen && (
        <AssignTaskModal
          isOpen={isAssignTaskOpen}
          onClose={() => setIsAssignTaskOpen(false)}
          allEmployees={employees}
          onTaskAssigned={(newTask) => {
            setProject(prev => ({
              ...prev,
              tasks: [...(prev.tasks || []), {
                title: newTask.title,
                team: newTask.assigneeName,
                priority: newTask.priority,
                status: "PROGRESS",
                due: newTask.dueDate
              }]
            }));
          }}
        />
      )}

    </div>
  );
}
