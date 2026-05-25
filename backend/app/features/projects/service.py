from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.features.projects.model import Project
from app.features.projects.repository import ProjectRepository
from app.features.projects.schemas import ProjectCreate, ProjectUpdate
from app.features.users.model import User
from app.shared.exceptions import not_found


class ProjectService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._projects = ProjectRepository(session)

    async def list_projects(self, user: User) -> list[Project]:
        return await self._projects.list_for_owner(user.id)

    async def create_project(self, user: User, payload: ProjectCreate) -> Project:
        project = Project(name=payload.name, description=payload.description, owner_id=user.id)
        await self._projects.add(project)
        await self._session.commit()
        return project

    async def update_project(self, user: User, project_id: UUID, payload: ProjectUpdate) -> Project:
        project = await self._projects.get_owned(project_id, user.id)
        if project is None:
            raise not_found("Project")
        update_data = payload.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(project, field, value)
        await self._session.commit()
        return project

    async def delete_project(self, user: User, project_id: UUID) -> None:
        project = await self._projects.get_owned(project_id, user.id)
        if project is None:
            raise not_found("Project")
        await self._projects.delete(project)
        await self._session.commit()
