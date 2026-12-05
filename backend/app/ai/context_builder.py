from datetime import date, datetime, time, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task import Task, TaskOccurrence


def _enum_value(value) -> str:
    """
    Convert an enum value into a string.
    """

    return value.value if hasattr(value, "value") else str(value)


def _serialize_task(task: Task) -> dict:
    """
    Convert a Task model into safe, structured context.
    """

    return {
        "id": str(task.id),
        "parent_id": str(task.parent_id) if task.parent_id else None,
        "title": task.title,
        "description": task.description,
        "due_date": task.due_date.isoformat() if task.due_date else None,
        "due_time": task.due_time.isoformat() if task.due_time else None,
        "status": _enum_value(task.status),
        "priority": _enum_value(task.priority),
        "completed_at": (
            task.completed_at.isoformat()
            if task.completed_at
            else None
        ),
    }


def _serialize_occurrence(occurrence: TaskOccurrence) -> dict:
    """
    Convert a recurring task occurrence into structured context.
    """

    return {
        "id": str(occurrence.id),
        "task_id": str(occurrence.task_id),
        "occurrence_date": occurrence.occurrence_date.isoformat(),
        "status": _enum_value(occurrence.status),
        "completed_at": (
            occurrence.completed_at.isoformat()
            if occurrence.completed_at
            else None
        ),
    }


def build_task_context(
    db: Session,
    user_id: UUID,
    today: date | None = None,
) -> dict:
    """
    Build a compact productivity context for one user.

    The context includes regular tasks and recurring occurrences.

    All queries are restricted to the authenticated user's data.
    """

    if today is None:
        today = datetime.now(timezone.utc).date()

    tomorrow = today + timedelta(days=1)
    upcoming_end = today + timedelta(days=7)
    recent_start = today - timedelta(days=7)

    # -----------------------------------------------------
    # Retrieve the user's tasks
    # -----------------------------------------------------

    task_statement = (
        select(Task)
        .where(Task.user_id == user_id)
        .order_by(
            Task.due_date.asc().nullslast(),
            Task.created_at.desc(),
        )
        .limit(200)
    )

    tasks = list(db.scalars(task_statement).all())

    pending_statuses = {
        "pending",
        "in_progress",
    }

    overdue_tasks = []
    today_tasks = []
    upcoming_tasks = []
    completed_today = []
    other_tasks = []

    for task in tasks:
        task_data = _serialize_task(task)

        task_status = _enum_value(task.status)

        if (
            task.due_date is not None
            and task.due_date < today
            and task_status in pending_statuses
        ):
            overdue_tasks.append(task_data)

        elif (
            task.due_date == today
            and task_status in pending_statuses
        ):
            today_tasks.append(task_data)

        elif (
            task.due_date is not None
            and today < task.due_date <= upcoming_end
            and task_status in pending_statuses
        ):
            upcoming_tasks.append(task_data)

        elif (
            task.completed_at is not None
            and task.completed_at.date() == today
        ):
            completed_today.append(task_data)

        else:
            other_tasks.append(task_data)

    # -----------------------------------------------------
    # Retrieve recurring occurrences
    # -----------------------------------------------------

    occurrence_statement = (
        select(TaskOccurrence)
        .join(Task, Task.id == TaskOccurrence.task_id)
        .where(
            Task.user_id == user_id,
            TaskOccurrence.occurrence_date >= recent_start,
            TaskOccurrence.occurrence_date <= upcoming_end,
        )
        .order_by(TaskOccurrence.occurrence_date.asc())
        .limit(200)
    )

    occurrences = list(
        db.scalars(occurrence_statement).all()
    )

    serialized_occurrences = [
        _serialize_occurrence(occurrence)
        for occurrence in occurrences
    ]

    return {
        "date": today.isoformat(),
        "summary": {
            "overdue_task_count": len(overdue_tasks),
            "today_task_count": len(today_tasks),
            "upcoming_task_count": len(upcoming_tasks),
            "completed_today_count": len(completed_today),
        },
        "tasks": {
            "overdue": overdue_tasks,
            "today": today_tasks,
            "upcoming": upcoming_tasks,
            "completed_today": completed_today,
            "other": other_tasks,
        },
        "recurring_occurrences": serialized_occurrences,
    }