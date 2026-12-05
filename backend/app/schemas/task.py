from datetime import date, datetime, time
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.enums import TaskPriority, TaskStatus


class TaskCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None

    parent_id: UUID | None = None

    due_date: date | None = None
    due_time: time | None = None

    status: TaskStatus = TaskStatus.PENDING
    priority: TaskPriority = TaskPriority.MEDIUM

    position: int = Field(default=0, ge=0)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Task title cannot be empty.")

        return value


class TaskUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None

    parent_id: UUID | None = None

    due_date: date | None = None
    due_time: time | None = None

    status: TaskStatus | None = None
    priority: TaskPriority | None = None

    position: int | None = Field(default=None, ge=0)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("Task title cannot be empty.")

        return value


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    parent_id: UUID | None

    title: str
    description: str | None

    due_date: date | None
    due_time: time | None

    status: TaskStatus
    priority: TaskPriority

    position: int
    completed_at: datetime | None

    created_at: datetime
    updated_at: datetime
