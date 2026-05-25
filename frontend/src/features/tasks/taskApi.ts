import { apiRequest, authHeader } from '../../lib/api';
import type { Task, TaskCreatePayload, TaskStatus } from './types';

export function getTasks(token: string) {
  return apiRequest<Task[]>('/tasks', {
    headers: authHeader(token),
  });
}

export function createTask(token: string, payload: TaskCreatePayload) {
  return apiRequest<Task>('/tasks', {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}

export function updateTaskStatus(token: string, taskId: string, status: TaskStatus) {
  return apiRequest<Task>(`/tasks/${taskId}`, {
    method: 'PATCH',
    headers: authHeader(token),
    body: JSON.stringify({ status }),
  });
}
