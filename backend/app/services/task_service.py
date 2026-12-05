from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task import Task
from app.models.enums import TaskStatus
from app.services.exceptions import (
    InvalidOperationError,
    ResourceNotFoundError,
)


def _get_user_task(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> Task:
    """Retrieve a task belonging to the specified user."""

    statement = select(Task).where(
        Task.id == task_id,
        Task.user_id == user_id,
    )

    task = db.scalar(statement)

    if task is None:
        raise ResourceNotFoundError("Task not found.")

    return task


def _validate_parent(
    db: Session,
    parent_id: UUID | None,
    user_id: UUID,
) -> Task | None:
    """Validate that the proposed parent belongs to the user."""

    if parent_id is None:
        return None

    parent = _get_user_task(db, parent_id, user_id)

    return parent


def _validate_no_cycle(
    db: Session,
    task: Task,
    new_parent_id: UUID | None,
) -> None:
    """Prevent a task from becoming its own ancestor."""

    if new_parent_id is None:
        return

    if new_parent_id == task.id:
        raise InvalidOperationError(
            "A task cannot be its own parent."
        )

    current_parent_id = new_parent_id
    visited = set()

    while current_parent_id is not None:
        if current_parent_id == task.id:
            raise InvalidOperationError(
                "This operation would create a circular task hierarchy."
            )

        if current_parent_id in visited:
            raise InvalidOperationError(
                "The existing task hierarchy contains a cycle."
            )

        visited.add(current_parent_id)

        parent = db.scalar(
            select(Task).where(
                Task.id == current_parent_id,
                Task.user_id == task.user_id,
            )
        )

        if parent is None:
            raise ResourceNotFoundError(
                "Parent task not found."
            )

        current_parent_id = parent.parent_id


def _update_completion_timestamp(task: Task) -> None:
    """Keep completed_at synchronized with task status."""

    if task.status == TaskStatus.COMPLETED:
        if task.completed_at is None:
            task.completed_at = datetime.now(timezone.utc)
    else:
        task.completed_at = None


def create_task(
    db: Session,
    user_id: UUID,
    task_data: dict,
) -> Task:
    """Create a new task or subtask."""

    parent_id = task_data.get("parent_id")

    _validate_parent(
        db=db,
        parent_id=parent_id,
        user_id=user_id,
    )

    task = Task(
        user_id=user_id,
        **task_data,
    )

    _update_completion_timestamp(task)

    db.add(task)
    db.flush()

    return task


def list_tasks(
    db: Session,
    user_id: UUID,
) -> list[Task]:
    """Return all tasks belonging to a user."""

    statement = (
        select(Task)
        .where(Task.user_id == user_id)
        .order_by(
            Task.parent_id.asc().nullsfirst(),
            Task.position.asc(),
            Task.created_at.asc(),
        )
    )

    return list(db.scalars(statement).all())


def get_task(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> Task:
    """Retrieve one task belonging to a user."""

    return _get_user_task(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )


def update_task(
    db: Session,
    task_id: UUID,
    user_id: UUID,
    update_data: dict,
) -> Task:
    """Update an existing task."""

    task = _get_user_task(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )

    if "parent_id" in update_data:
        new_parent_id = update_data["parent_id"]

        _validate_parent(
            db=db,
            parent_id=new_parent_id,
            user_id=user_id,
        )

        _validate_no_cycle(
            db=db,
            task=task,
            new_parent_id=new_parent_id,
        )

    for field, value in update_data.items():
        setattr(task, field, value)

    _update_completion_timestamp(task)

    db.flush()

    return task


def delete_task(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> None:
    """Delete a task belonging to a user."""

    task = _get_user_task(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )

    db.delete(task)
    db.flush()


def list_subtasks(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> list[Task]:
    """Return direct children of a task."""

    # Verify that the parent task belongs to the user.
    _get_user_task(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )

    statement = (
        select(Task)
        .where(
            Task.parent_id == task_id,
            Task.user_id == user_id,
        )
        .order_by(
            Task.position.asc(),
            Task.created_at.asc(),
        )
    )

    return list(db.scalars(statement).all())