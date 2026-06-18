// Task service — thin data layer.
// Swap these implementations for real API calls when the backend is ready.

import { assignedToMeTasks, assignedByMeTasks } from "../data/tasks";
import { taskChats } from "../data/taskChats";

// Runtime registry for tasks created during the session (e.g. via AssignNewTaskModal)
const sessionRegistry = {};

export const registerTask = (task) => {
  sessionRegistry[task.id] = task;
};

export const getTaskById = (taskId) => {
  return (
    sessionRegistry[taskId] ||
    assignedToMeTasks.find((t) => t.id === taskId) ||
    assignedByMeTasks.find((t) => t.id === taskId) ||
    null
  );
};

export const getChatByTaskId = (taskId) => {
  return taskChats[taskId] ? [...taskChats[taskId]] : [];
};

export const sendMessage = (taskId, message) => {
  if (!taskChats[taskId]) taskChats[taskId] = [];
  taskChats[taskId] = [...taskChats[taskId], message];
  return taskChats[taskId];
};

export const updateTaskStatus = (taskId, newStatus) => {
  const task =
    assignedToMeTasks.find((t) => t.id === taskId) ||
    assignedByMeTasks.find((t) => t.id === taskId) ||
    sessionRegistry[taskId];

  if (task) task.status = newStatus;
};
