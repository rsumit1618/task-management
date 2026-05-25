export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_at: string | null;
  project_id: string;
  assignee_id: string | null;
  created_by_id: string;
};

export type TaskCreatePayload = {
  title: string;
  description?: string;
  priority: TaskPriority;
  due_at?: string | null;
  project_id: string;
  assignee_id?: string | null;
};
