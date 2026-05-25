from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.features.tasks.model import TaskPriority, TaskStatus


class TaskCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    priority: TaskPriority = TaskPriority.medium
    due_at: datetime | None = None
    project_id: UUID
    assignee_id: UUID | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=4000)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_at: datetime | None = None
    assignee_id: UUID | None = None


class TaskRead(BaseModel):
    id: UUID
    title: str
    description: str | None
    status: TaskStatus
    priority: TaskPriority
    due_at: datetime | None
    project_id: UUID
    assignee_id: UUID | None
    created_by_id: UUID

    model_config = {"from_attributes": True}
