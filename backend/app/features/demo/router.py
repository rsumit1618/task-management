from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token
from app.db.session import get_session
from app.features.auth.schemas import TokenResponse
from app.features.projects.model import Project
from app.features.projects.repository import ProjectRepository
from app.features.tasks.model import Task, TaskPriority, TaskStatus
from app.features.tasks.repository import TaskRepository
from app.features.users.repository import UserRepository
from app.features.users.schemas import UserCreate, UserRead
from app.features.users.service import UserService

router = APIRouter(prefix="/demo", tags=["Demo"])


@router.post("/seed", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def seed_demo_data(
    session: Annotated[AsyncSession, Depends(get_session)],
) -> TokenResponse:
    users = UserRepository(session)
    user = await users.get_by_email("demo@example.com")

    if user is None:
        user = await UserService(users).create_user(
            UserCreate(
                email="demo@example.com",
                full_name="Demo Manager",
                password="DemoPass123",
            )
        )

    projects = ProjectRepository(session)
    existing_projects = await projects.list_for_owner(user.id)
    if not existing_projects:
        platform = await projects.add(
            Project(
                name="Backend Platform",
                description="API, auth, database, and deployment work.",
                owner_id=user.id,
            )
        )
        product = await projects.add(
            Project(
                name="Product UI",
                description="Task board, onboarding, and workflow screens.",
                owner_id=user.id,
            )
        )

        tasks = TaskRepository(session)
        await tasks.add(
            Task(
                title="Finalize API permission model",
                description="Review ownership checks for project-scoped task access.",
                status=TaskStatus.in_progress,
                priority=TaskPriority.high,
                due_at=datetime.now(UTC) + timedelta(days=1),
                project_id=platform.id,
                assignee_id=user.id,
                created_by_id=user.id,
            )
        )
        await tasks.add(
            Task(
                title="Design onboarding empty states",
                description="Create focused screens for first project and first task flows.",
                status=TaskStatus.todo,
                priority=TaskPriority.medium,
                due_at=datetime.now(UTC) + timedelta(days=3),
                project_id=product.id,
                assignee_id=user.id,
                created_by_id=user.id,
            )
        )
        await tasks.add(
            Task(
                title="Ship migration baseline",
                description="Validate Alembic migration and local Docker startup.",
                status=TaskStatus.done,
                priority=TaskPriority.medium,
                due_at=datetime.now(UTC) - timedelta(days=1),
                project_id=platform.id,
                assignee_id=user.id,
                created_by_id=user.id,
            )
        )

    await session.commit()
    return TokenResponse(
        access_token=create_access_token(str(user.id)),
        user=UserRead.model_validate(user),
    )
