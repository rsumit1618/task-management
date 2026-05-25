import {
  Bell,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCcw,
  Search,
  Settings2,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';

import { IconButton } from '../../components/IconButton';
import type { AuthResponse } from '../auth/types';
import { createProject, getProjects } from '../projects/projectApi';
import type { Project } from '../projects/types';
import { createTask, getTasks, updateTaskStatus } from '../tasks/taskApi';
import type { Task, TaskPriority, TaskStatus } from '../tasks/types';

type DashboardProps = {
  auth: AuthResponse;
  onLogout: () => void;
};

type View = 'dashboard' | 'tasks' | 'projects' | 'team' | 'calendar';

const columns: Array<{ key: TaskStatus; title: string }> = [
  { key: 'todo', title: 'To do' },
  { key: 'in_progress', title: 'In progress' },
  { key: 'done', title: 'Done' },
];

const priorityClass: Record<TaskPriority, string> = {
  low: 'priority priority--low',
  medium: 'priority priority--medium',
  high: 'priority priority--high',
};

function formatDate(value: string | null) {
  if (!value) {
    return 'No due date';
  }
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value));
}

function TaskCard({
  task,
  projectName,
  onMove,
}: {
  task: Task;
  projectName: string;
  onMove: (taskId: string, status: TaskStatus) => void;
}) {
  return (
    <article className="task-card">
      <div className="task-card__topline">
        <span className={priorityClass[task.priority]}>{task.priority}</span>
        <span>{formatDate(task.due_at)}</span>
      </div>
      <h3>{task.title}</h3>
      <p>{task.description ?? 'No description added.'}</p>
      <div className="task-card__meta">
        <span>{projectName}</span>
        <select value={task.status} onChange={(event) => onMove(task.id, event.target.value as TaskStatus)}>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
      </div>
    </article>
  );
}

export function Dashboard({ auth, onLogout }: DashboardProps) {
  const [view, setView] = useState<View>('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskProjectId, setTaskProjectId] = useState('');

  const projectNameById = useMemo(
    () => Object.fromEntries(projects.map((project) => [project.id, project.name])),
    [projects],
  );

  const visibleTasks = tasks.filter((task) => {
    const text = `${task.title} ${task.description ?? ''} ${projectNameById[task.project_id] ?? ''}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  async function loadWorkspace() {
    setError('');
    setIsLoading(true);
    try {
      const [nextProjects, nextTasks] = await Promise.all([
        getProjects(auth.access_token),
        getTasks(auth.access_token),
      ]);
      setProjects(nextProjects);
      setTasks(nextTasks);
      setTaskProjectId((current) => current || nextProjects[0]?.id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load workspace');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadWorkspace();
  }, []);

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const project = await createProject(auth.access_token, {
      name: projectName,
      description: projectDescription || undefined,
    });
    setProjects((current) => [project, ...current]);
    setTaskProjectId((current) => current || project.id);
    setProjectName('');
    setProjectDescription('');
  }

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const task = await createTask(auth.access_token, {
      title: taskTitle,
      description: taskDescription || undefined,
      priority: taskPriority,
      project_id: taskProjectId,
    });
    setTasks((current) => [task, ...current]);
    setTaskTitle('');
    setTaskDescription('');
    setTaskPriority('medium');
  }

  async function handleMoveTask(taskId: string, status: TaskStatus) {
    const updated = await updateTaskStatus(auth.access_token, taskId, status);
    setTasks((current) => current.map((task) => (task.id === taskId ? updated : task)));
  }

  const completed = tasks.filter((task) => task.status === 'done').length;
  const inProgress = tasks.filter((task) => task.status === 'in_progress').length;

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <span className="brand__mark">T</span>
          <span>TaskFlow</span>
        </div>
        <nav className="nav-list">
          <button className={view === 'dashboard' ? 'nav-list__item nav-list__item--active' : 'nav-list__item'} onClick={() => setView('dashboard')}>
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button className={view === 'tasks' ? 'nav-list__item nav-list__item--active' : 'nav-list__item'} onClick={() => setView('tasks')}>
            <CheckCircle2 size={18} /> Tasks
          </button>
          <button className={view === 'projects' ? 'nav-list__item nav-list__item--active' : 'nav-list__item'} onClick={() => setView('projects')}>
            <FolderKanban size={18} /> Projects
          </button>
          <button className={view === 'team' ? 'nav-list__item nav-list__item--active' : 'nav-list__item'} onClick={() => setView('team')}>
            <Users size={18} /> Team
          </button>
          <button className={view === 'calendar' ? 'nav-list__item nav-list__item--active' : 'nav-list__item'} onClick={() => setView('calendar')}>
            <CalendarDays size={18} /> Calendar
          </button>
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Signed in as {auth.user.full_name}</p>
            <h1>{view === 'dashboard' ? 'Task operations board' : `${view[0].toUpperCase()}${view.slice(1)}`}</h1>
          </div>
          <div className="topbar__actions">
            <label className="search-field">
              <Search size={18} />
              <input placeholder="Search tasks" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <IconButton label="Refresh workspace" icon={RefreshCcw} onClick={() => void loadWorkspace()} />
            <IconButton label="Notifications" icon={Bell} />
            <IconButton label="Board settings" icon={Settings2} />
            <button className="primary-action" type="button" onClick={() => setView('tasks')}>
              <Plus size={18} /> New task
            </button>
            <IconButton label="Logout" icon={LogOut} onClick={onLogout} />
          </div>
        </header>

        {error && <p className="form-error">{error}</p>}
        {isLoading && <p className="empty-state">Loading workspace data from the backend...</p>}

        <section className="metrics" aria-label="Task metrics">
          <div className="metric"><span>Total tasks</span><strong>{tasks.length}</strong></div>
          <div className="metric"><span>Completed</span><strong>{completed}</strong></div>
          <div className="metric"><span>In progress</span><strong>{inProgress}</strong></div>
          <div className="metric"><span>Active projects</span><strong>{projects.length}</strong></div>
        </section>

        {(view === 'dashboard' || view === 'tasks') && (
          <section className="content-grid">
            <form className="work-form" onSubmit={handleCreateTask}>
              <h2>Create task</h2>
              <label>
                Title
                <input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} required />
              </label>
              <label>
                Description
                <textarea value={taskDescription} onChange={(event) => setTaskDescription(event.target.value)} />
              </label>
              <div className="form-row">
                <label>
                  Project
                  <select value={taskProjectId} onChange={(event) => setTaskProjectId(event.target.value)} required>
                    <option value="" disabled>Select project</option>
                    {projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}
                  </select>
                </label>
                <label>
                  Priority
                  <select value={taskPriority} onChange={(event) => setTaskPriority(event.target.value as TaskPriority)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <button className="primary-action primary-action--wide" type="submit" disabled={!taskProjectId}>Add task</button>
            </form>

            <section className="board" aria-label="Task board">
              {columns.map((column) => {
                const columnTasks = visibleTasks.filter((task) => task.status === column.key);
                return (
                  <div className="board-column" key={column.key}>
                    <div className="board-column__header">
                      <h2>{column.title}</h2>
                      <span>{columnTasks.length}</span>
                    </div>
                    <div className="board-column__tasks">
                      {columnTasks.map((task) => (
                        <TaskCard
                          task={task}
                          key={task.id}
                          projectName={projectNameById[task.project_id] ?? 'Unknown project'}
                          onMove={handleMoveTask}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          </section>
        )}

        {(view === 'dashboard' || view === 'projects') && (
          <section className="content-grid content-grid--projects">
            <form className="work-form" onSubmit={handleCreateProject}>
              <h2>Create project</h2>
              <label>
                Name
                <input value={projectName} onChange={(event) => setProjectName(event.target.value)} required />
              </label>
              <label>
                Description
                <textarea value={projectDescription} onChange={(event) => setProjectDescription(event.target.value)} />
              </label>
              <button className="primary-action primary-action--wide" type="submit">Add project</button>
            </form>

            <div className="project-list">
              {projects.map((project) => (
                <article className="project-row" key={project.id}>
                  <div>
                    <h3>{project.name}</h3>
                    <p>{project.description ?? 'No description added.'}</p>
                  </div>
                  <strong>{tasks.filter((task) => task.project_id === project.id).length} tasks</strong>
                </article>
              ))}
            </div>
          </section>
        )}

        {view === 'team' && (
          <section className="empty-state">
            <h2>Team</h2>
            <p>The backend is ready for assignment fields. Multi-user team management can be expanded from the users feature.</p>
          </section>
        )}

        {view === 'calendar' && (
          <section className="empty-state">
            <h2>Calendar</h2>
            <p>Tasks with due dates from PostgreSQL can be rendered here as a timeline or calendar view.</p>
          </section>
        )}
      </main>
    </div>
  );
}
