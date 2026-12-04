import uuid
from datetime import date, datetime, time

from sqlalchemy import (
    JSON,
    CheckConstraint,
    Date,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Integer,
    String,
    Text,
    Time,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import (
    RecurrenceFrequency,
    TaskPriority,
    TaskStatus,
)


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("tasks.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    due_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
        index=True,
    )

    due_time: Mapped[time | None] = mapped_column(
        Time,
        nullable=True,
    )

    status: Mapped[TaskStatus] = mapped_column(
        SQLAlchemyEnum(TaskStatus, name="task_status"),
        default=TaskStatus.PENDING,
        nullable=False,
    )

    priority: Mapped[TaskPriority] = mapped_column(
        SQLAlchemyEnum(TaskPriority, name="task_priority"),
        default=TaskPriority.MEDIUM,
        nullable=False,
    )

    position: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationships

    user: Mapped["User"] = relationship(
        back_populates="tasks",
    )

    parent: Mapped["Task | None"] = relationship(
        back_populates="children",
        remote_side="Task.id",
    )

    children: Mapped[list["Task"]] = relationship(
        back_populates="parent",
    )

    recurrence: Mapped["TaskRecurrence | None"] = relationship(
        back_populates="task",
        uselist=False,
        cascade="all, delete-orphan",
    )

    occurrences: Mapped[list["TaskOccurrence"]] = relationship(
        back_populates="task",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<Task(id={self.id}, title={self.title})>"


class TaskRecurrence(Base):
    __tablename__ = "task_recurrences"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    task_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("tasks.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    frequency: Mapped[RecurrenceFrequency] = mapped_column(
        SQLAlchemyEnum(
            RecurrenceFrequency,
            name="recurrence_frequency",
        ),
        nullable=False,
    )

    interval: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False,
    )

    days_of_week: Mapped[list[int] | None] = mapped_column(
        JSON,
        nullable=True,
    )

    day_of_month: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    starts_on: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    ends_on: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    timezone: Mapped[str] = mapped_column(
        String(100),
        default="UTC",
        nullable=False,
    )

    task: Mapped["Task"] = relationship(
        back_populates="recurrence",
    )

    __table_args__ = (
        CheckConstraint(
            "interval >= 1",
            name="ck_task_recurrences_interval_positive",
        ),
        CheckConstraint(
            "day_of_month IS NULL OR "
            "(day_of_month >= 1 AND day_of_month <= 31)",
            name="ck_task_recurrences_day_of_month",
        ),
    )


class TaskOccurrence(Base):
    __tablename__ = "task_occurrences"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    task_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("tasks.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    occurrence_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    status: Mapped[TaskStatus] = mapped_column(
        SQLAlchemyEnum(TaskStatus, name="task_status"),
        default=TaskStatus.PENDING,
        nullable=False,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    task: Mapped["Task"] = relationship(
        back_populates="occurrences",
    )

    __table_args__ = (
        UniqueConstraint(
            "task_id",
            "occurrence_date",
            name="uq_task_occurrence_date",
        ),
    )