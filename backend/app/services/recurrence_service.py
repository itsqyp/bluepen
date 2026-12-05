import calendar
from datetime import date, datetime, timedelta, timezone
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.enums import RecurrenceFrequency, TaskStatus
from app.models.task import Task, TaskRecurrence, TaskOccurrence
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

    task = db.scalar(
        select(Task).where(
            Task.id == task_id,
            Task.user_id == user_id,
        )
    )

    if task is None:
        raise ResourceNotFoundError("Task not found.")

    return task


def _get_task_recurrence(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> TaskRecurrence:
    """Retrieve a task's recurrence after checking ownership."""

    _get_user_task(db, task_id, user_id)

    recurrence = db.scalar(
        select(TaskRecurrence).where(
            TaskRecurrence.task_id == task_id,
        )
    )

    if recurrence is None:
        raise ResourceNotFoundError(
            "Recurrence not found for this task."
        )

    return recurrence


def _validate_timezone(timezone_name: str) -> None:
    """Validate an IANA timezone name."""

    try:
        ZoneInfo(timezone_name)
    except (ZoneInfoNotFoundError, ValueError) as exc:
        raise InvalidOperationError(
            "Invalid timezone. Use a valid IANA timezone name."
        ) from exc


def _validate_recurrence_data(data: dict) -> None:
    """Validate recurrence rules, including combined update values."""

    frequency = data["frequency"]
    interval = data["interval"]
    days_of_week = data["days_of_week"]
    day_of_month = data["day_of_month"]
    starts_on = data["starts_on"]
    ends_on = data["ends_on"]
    timezone_name = data["timezone"]

    if interval < 1:
        raise InvalidOperationError(
            "Recurrence interval must be at least 1."
        )

    if ends_on is not None and ends_on < starts_on:
        raise InvalidOperationError(
            "Recurrence end date cannot be earlier than its start date."
        )

    if frequency == RecurrenceFrequency.WEEKLY:
        if not days_of_week:
            raise InvalidOperationError(
                "Weekly recurrence requires at least one weekday."
            )

        if any(day < 0 or day > 6 for day in days_of_week):
            raise InvalidOperationError(
                "Weekdays must be between 0 and 6."
            )

        if len(days_of_week) != len(set(days_of_week)):
            raise InvalidOperationError(
                "Duplicate weekdays are not allowed."
            )

    if day_of_month is not None:
        if not 1 <= day_of_month <= 31:
            raise InvalidOperationError(
                "Day of month must be between 1 and 31."
            )

    _validate_timezone(timezone_name)


def _get_recurrence_data(
    recurrence: TaskRecurrence,
) -> dict:
    """Build a dictionary containing the complete recurrence rules."""

    return {
        "frequency": recurrence.frequency,
        "interval": recurrence.interval,
        "days_of_week": recurrence.days_of_week,
        "day_of_month": recurrence.day_of_month,
        "starts_on": recurrence.starts_on,
        "ends_on": recurrence.ends_on,
        "timezone": recurrence.timezone,
    }


def create_recurrence(
    db: Session,
    task_id: UUID,
    user_id: UUID,
    recurrence_data: dict,
) -> TaskRecurrence:
    """Create recurrence rules for an existing task."""

    task = _get_user_task(db, task_id, user_id)

    existing = db.scalar(
        select(TaskRecurrence).where(
            TaskRecurrence.task_id == task.id,
        )
    )

    if existing is not None:
        raise InvalidOperationError(
            "This task already has a recurrence."
        )

    _validate_recurrence_data(recurrence_data)

    recurrence = TaskRecurrence(
        task_id=task.id,
        **recurrence_data,
    )

    db.add(recurrence)
    db.flush()

    return recurrence


def get_recurrence(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> TaskRecurrence:
    """Get recurrence rules for a task."""

    return _get_task_recurrence(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )


def update_recurrence(
    db: Session,
    task_id: UUID,
    user_id: UUID,
    update_data: dict,
) -> TaskRecurrence:
    """Update recurrence rules for a task."""

    recurrence = _get_task_recurrence(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )

    current_data = _get_recurrence_data(recurrence)
    updated_data = {**current_data, **update_data}

    _validate_recurrence_data(updated_data)

    for field, value in update_data.items():
        setattr(recurrence, field, value)

    db.flush()

    return recurrence


def delete_recurrence(
    db: Session,
    task_id: UUID,
    user_id: UUID,
) -> None:
    """Delete recurrence rules for a task."""

    recurrence = _get_task_recurrence(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )

    db.delete(recurrence)
    db.flush()


def _get_occurrence_date(
    recurrence: TaskRecurrence,
    occurrence_date: date,
) -> date | None:
    """Determine whether a date matches the recurrence rules."""

    if occurrence_date < recurrence.starts_on:
        return None

    if (
        recurrence.ends_on is not None
        and occurrence_date > recurrence.ends_on
    ):
        return None

    frequency = recurrence.frequency

    if frequency == RecurrenceFrequency.DAILY:
        days_difference = (
            occurrence_date - recurrence.starts_on
        ).days

        if days_difference % recurrence.interval == 0:
            return occurrence_date

        return None

    if frequency == RecurrenceFrequency.WEEKLY:
        start_week = (
            recurrence.starts_on
            - timedelta(days=recurrence.starts_on.weekday())
        )

        occurrence_week = (
            occurrence_date
            - timedelta(days=occurrence_date.weekday())
        )

        weeks_difference = (
            occurrence_week - start_week
        ).days // 7

        if weeks_difference % recurrence.interval != 0:
            return None

        if occurrence_date.weekday() not in (
            recurrence.days_of_week or []
        ):
            return None

        return occurrence_date

    if frequency == RecurrenceFrequency.MONTHLY:
        months_difference = (
            (occurrence_date.year - recurrence.starts_on.year) * 12
            + occurrence_date.month
            - recurrence.starts_on.month
        )

        if months_difference % recurrence.interval != 0:
            return None

        target_day = (
            recurrence.day_of_month
            if recurrence.day_of_month is not None
            else recurrence.starts_on.day
        )

        if occurrence_date.day == target_day:
            return occurrence_date

        return None

    if frequency == RecurrenceFrequency.YEARLY:
        years_difference = (
            occurrence_date.year - recurrence.starts_on.year
        )

        if years_difference % recurrence.interval != 0:
            return None

        target_day = (
            recurrence.day_of_month
            if recurrence.day_of_month is not None
            else recurrence.starts_on.day
        )

        if occurrence_date.month != recurrence.starts_on.month:
            return None

        if occurrence_date.day == target_day:
            return occurrence_date

        return None

    raise InvalidOperationError(
        "Unsupported recurrence frequency."
    )


def generate_occurrences(
    db: Session,
    task_id: UUID,
    user_id: UUID,
    start_date: date,
    end_date: date,
) -> list[TaskOccurrence]:
    """Generate missing occurrences within a date range."""

    if end_date < start_date:
        raise InvalidOperationError(
            "End date cannot be earlier than start date."
        )

    if (end_date - start_date).days > 366:
        raise InvalidOperationError(
            "Occurrence generation is limited to 366 days per request."
        )

    recurrence = _get_task_recurrence(
        db=db,
        task_id=task_id,
        user_id=user_id,
    )

    generation_start = max(
        start_date,
        recurrence.starts_on,
    )

    generation_end = end_date

    if recurrence.ends_on is not None:
        generation_end = min(
            generation_end,
            recurrence.ends_on,
        )

    if generation_end < generation_start:
        return []

    existing_dates = set(
        db.scalars(
            select(TaskOccurrence.occurrence_date).where(
                TaskOccurrence.task_id == task_id,
                TaskOccurrence.occurrence_date >= generation_start,
                TaskOccurrence.occurrence_date <= generation_end,
            )
        ).all()
    )

    created_occurrences = []

    current_date = generation_start

    while current_date <= generation_end:
        matching_date = _get_occurrence_date(
            recurrence,
            current_date,
        )

        if (
            matching_date is not None
            and matching_date not in existing_dates
        ):
            occurrence = TaskOccurrence(
                task_id=task_id,
                occurrence_date=matching_date,
                status=TaskStatus.PENDING,
            )

            db.add(occurrence)
            created_occurrences.append(occurrence)

        current_date += timedelta(days=1)

    db.flush()

    return created_occurrences


def list_occurrences(
    db: Session,
    task_id: UUID,
    user_id: UUID,
    start_date: date | None = None,
    end_date: date | None = None,
) -> list[TaskOccurrence]:
    """List occurrences belonging to a user's task."""

    _get_user_task(db, task_id, user_id)

    if start_date is not None and end_date is not None:
        if end_date < start_date:
            raise InvalidOperationError(
                "End date cannot be earlier than start date."
            )

    statement = select(TaskOccurrence).where(
        TaskOccurrence.task_id == task_id,
    )

    if start_date is not None:
        statement = statement.where(
            TaskOccurrence.occurrence_date >= start_date,
        )

    if end_date is not None:
        statement = statement.where(
            TaskOccurrence.occurrence_date <= end_date,
        )

    statement = statement.order_by(
        TaskOccurrence.occurrence_date.asc(),
    )

    return list(db.scalars(statement).all())


def update_occurrence_status(
    db: Session,
    task_id: UUID,
    occurrence_id: UUID,
    user_id: UUID,
    new_status: TaskStatus,
) -> TaskOccurrence:
    """Update the status of an individual occurrence."""

    _get_user_task(db, task_id, user_id)

    occurrence = db.scalar(
        select(TaskOccurrence).where(
            TaskOccurrence.id == occurrence_id,
            TaskOccurrence.task_id == task_id,
        )
    )

    if occurrence is None:
        raise ResourceNotFoundError(
            "Task occurrence not found."
        )

    occurrence.status = new_status

    if new_status == TaskStatus.COMPLETED:
        if occurrence.completed_at is None:
            occurrence.completed_at = datetime.now(timezone.utc)
    else:
        occurrence.completed_at = None

    db.flush()

    return occurrence