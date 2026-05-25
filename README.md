# Task Management

A production-style full-stack task management application with a Python FastAPI backend, PostgreSQL database, and React TypeScript frontend.

## Live Local URLs

After running the app locally:

```text
Frontend: http://localhost:5173
Backend API docs: http://localhost:8000/docs
Backend OpenAPI JSON: http://localhost:8000/openapi.json
PostgreSQL: localhost:5432
```

Demo account:

```text
Email: demo@example.com
Password: DemoPass123
```

## Features

- User registration and login.
- JWT authentication.
- Demo data seeding from the UI.
- Project create and list.
- Task create, list, search, and status update.
- PostgreSQL persistence.
- Automatic Alembic migrations when the backend container starts.
- Feature-based backend and frontend structure.
- Docker Compose setup for database, backend, and frontend.
- Linting, type checking, and tests configured.

## Tech Stack And Why

### Backend

**FastAPI**

FastAPI is used for the Python API because it is fast, typed, async-friendly, and automatically generates OpenAPI documentation.

**PostgreSQL**

PostgreSQL is used because task management data is relational: users own projects, projects contain tasks, and tasks can be assigned to users.

**SQLAlchemy 2.x**

SQLAlchemy is used as the ORM so the backend can model tables and relationships cleanly while still keeping strong control over queries.

**Alembic**

Alembic handles database migrations so schema changes are repeatable across machines and environments.

**Pydantic**

Pydantic validates request and response data, giving safer API contracts.

**JWT Authentication**

JWT tokens are used so the frontend can authenticate API requests without server-side sessions.

**Ruff, mypy, pytest**

These keep the backend maintainable:

- Ruff: linting and formatting.
- mypy: static type checking.
- pytest: automated tests.

### Frontend

**React**

React is used to build an interactive dashboard UI.

**TypeScript**

TypeScript catches frontend data and API integration mistakes early.

**Vite**

Vite provides a fast development server and production build tooling.

**Lucide React**

Lucide provides clean icons for sidebar and action buttons.

**Nginx**

In Docker, the final built frontend files are served by Nginx. Node is only needed during build time.

### Infrastructure

**Docker Compose**

Docker Compose runs all required services together:

- PostgreSQL database.
- FastAPI backend.
- React frontend served by Nginx.

## Project Structure

```text
task-management-python/
  backend/
    app/
      core/          settings and security
      db/            SQLAlchemy base, session, model registry
      features/
        auth/        register and login
        users/       user model and current-user dependency
        projects/    project CRUD
        tasks/       task CRUD
        demo/        demo seed endpoint
      shared/        reusable helpers
    alembic/         database migrations
    tests/           backend tests
    Dockerfile
    pyproject.toml
    .env.example

  frontend/
    src/
      app/           app shell and auth screen
      components/    shared UI components
      features/
        auth/        auth API and types
        dashboard/   working dashboard UI
        projects/    project API and types
        tasks/       task API and types
      lib/           API request helper
      styles/        global CSS
    Dockerfile
    package.json

  docker-compose.yml
  README.md
```

## Prerequisites

Install these on your machine:

- Docker Desktop
- Git
- VS Code

Optional for local development without Docker:

- Python 3.12+
- Node.js 20+
- npm

## Run The App With Docker

From the project root:

```powershell
cd C:\Users\Sumit\full-stack-developer\task-management-python
docker compose up --build
```

If you want it to run in the background:

```powershell
docker compose up -d --build
```

Open:

```text
http://localhost:5173
```

The backend automatically runs:

```text
alembic upgrade head
```

So the PostgreSQL schema is created before the API starts.

## Use The App

1. Open `http://localhost:5173`.
2. Click **Seed demo data and enter**.
3. The frontend calls `POST /api/v1/demo/seed`.
4. The backend creates the demo user, projects, and tasks in PostgreSQL.
5. Use the dashboard to create projects, create tasks, search tasks, and move task status.

You can also register a new account from the login screen.

## Verify Data In PostgreSQL

Run:

```powershell
docker compose exec db psql -U postgres -d task_management
```

Inside `psql`:

```sql
select * from users;
select * from projects;
select * from tasks;
```

Quick count check:

```powershell
docker compose exec db psql -U postgres -d task_management -c "select 'users' as table_name, count(*) from users union all select 'projects', count(*) from projects union all select 'tasks', count(*) from tasks;"
```

Expected after demo seed:

```text
users: 1
projects: 2
tasks: 3
```

## Useful Docker Commands

Start:

```powershell
docker compose up -d --build
```

Stop:

```powershell
docker compose down
```

Stop and remove database volume:

```powershell
docker compose down -v
```

View containers:

```powershell
docker compose ps
```

View backend logs:

```powershell
docker compose logs backend -f
```

View frontend logs:

```powershell
docker compose logs frontend -f
```

## Local Backend Development

From the backend folder:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload
```

Run backend checks:

```powershell
ruff check .
mypy app
pytest
```

Run migrations manually:

```powershell
alembic upgrade head
```

## Local Frontend Development

From the frontend folder:

```powershell
cd frontend
npm install
npm run dev
```

Run frontend checks:

```powershell
npm run lint
npm run build
```

## API Flow Example

When the UI creates a task:

```text
frontend/src/features/dashboard/Dashboard.tsx
  -> createTask()
frontend/src/features/tasks/taskApi.ts
  -> POST /api/v1/tasks
backend/app/features/tasks/router.py
  -> TaskService
backend/app/features/tasks/service.py
  -> TaskRepository
backend/app/features/tasks/repository.py
  -> PostgreSQL
```

## Navigation

Navigation is currently handled with local React state in:

```text
frontend/src/features/dashboard/Dashboard.tsx
```

The sidebar switches between:

```text
dashboard
tasks
projects
team
calendar
```

For a larger version, React Router can be added and each view can become its own route.

## Why Node Modules Exist

This project uses Python for the backend, but the frontend is React.

React development needs Node.js and npm for:

- downloading frontend packages into `node_modules`
- running the Vite development server
- compiling TypeScript
- building production HTML, CSS, and JavaScript

In Docker production, Node is only used in the frontend build stage. The final frontend container serves static files with Nginx.

## GitHub Push

Repository:

```text
https://github.com/rsumit1618/task-management.git
```

Typical first push commands:

```powershell
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/rsumit1618/task-management.git
git push -u origin main
```
