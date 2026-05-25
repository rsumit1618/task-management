from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.projects.model import Project
from app.features.tasks.model import Task


class TaskRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_for_owner(self, owner_id: UUID) -> list[Task]:
        result = await self._session.execute(
            select(Task)
            .join(Project)
            .where(Project.owner_id == owner_id)
            .order_by(Task.created_at.desc())
        )
        return list(result.scalars().all())

    async def get_for_owner(self, task_id: UUID, owner_id: UUID) -> Task | None:
        result = await self._session.execute(
            select(Task).join(Project).where(Task.id == task_id, Project.owner_id == owner_id)
        )
        return result.scalar_one_or_none()

    async def add(self, task: Task) -> Task:
        self._session.add(task)
        await self._session.flush()
        return task

    async def delete(self, task: Task) -> None:
        await self._session.delete(task)
