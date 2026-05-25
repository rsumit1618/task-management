from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.features.projects.repository import ProjectRepository
from app.features.tasks.model import Task
from app.features.tasks.repository import TaskRepository
from app.features.tasks.schemas import TaskCreate, TaskUpdate
from app.features.users.model import User
from app.shared.exceptions import not_found


class TaskService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._tasks = TaskRepository(session)
        self._projects = ProjectRepository(session)

    async def list_tasks(self, user: User) -> list[Task]:
        return await self._tasks.list_for_owner(user.id)

    async def create_task(self, user: User, payload: TaskCreate) -> Task:
        project = await self._projects.get_owned(payload.project_id, user.id)
        if project is None:
            raise not_found("Project")
        task = Task(**payload.model_dump(), created_by_id=user.id)
        await self._tasks.add(task)
        await self._session.commit()
        return task

    async def update_task(self, user: User, task_id: UUID, payload: TaskUpdate) -> Task:
        task = await self._tasks.get_for_owner(task_id, user.id)
        if task is None:
            raise not_found("Task")
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(task, field, value)
        await self._session.commit()
        return task

    async def delete_task(self, user: User, task_id: UUID) -> None:
        task = await self._tasks.get_for_owner(task_id, user.id)
        if task is None:
            raise not_found("Task")
        await self._tasks.delete(task)
        await self._session.commit()
