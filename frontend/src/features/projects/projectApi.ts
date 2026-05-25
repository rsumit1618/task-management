import { apiRequest, authHeader } from '../../lib/api';
import type { Project } from './types';

export function getProjects(token: string) {
  return apiRequest<Project[]>('/projects', {
    headers: authHeader(token),
  });
}

export function createProject(token: string, payload: { name: string; description?: string }) {
  return apiRequest<Project>('/projects', {
    method: 'POST',
    headers: authHeader(token),
    body: JSON.stringify(payload),
  });
}
