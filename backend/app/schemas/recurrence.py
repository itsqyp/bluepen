from datetime import date, datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.models.enums import RecurrenceFrequency, TaskStatus


class RecurrenceCreateRequest(BaseModel):
    frequency: RecurrenceFrequency

    interval: int = Field(default=1, ge=1)

    # Monday = 0, Tuesday = 1, ..., Sunday = 6
    days_of_week: list[int] | None = None

    day_of_month: int | None = Field(
        default=None,
        ge=1,
        le=31,
    )

    starts_on: date
    ends_on: date | None = None

    timezone: str = Field(
        default="UTC",
        min_length=1,
        max_length=100,
    )

    @field_validator("days_of_week")
    @classmethod
    def validate_days_of_week(
        cls,
        value: list[int] | None,
    ) -> list[int] | None:
        if value is None:
            return value

        if not value:
            raise ValueError(
                "days_of_week cannot be an empty list."
            )

        if any(day < 0 or day > 6 for day in value):
            raise ValueError(
                "Weekdays must be between 0 (Monday) and 6 (Sunday)."
            )

        if len(value) != len(set(value)):
            raise ValueError(
                "Duplicate weekdays are not allowed."
            )

        return sorted(value)

    @model_validator(mode="after")
    def validate_recurrence(self):
        if self.ends_on is not None and self.ends_on < self.starts_on:
            raise ValueError(
                "ends_on cannot be earlier than starts_on."
            )

        if (
            self.frequency == RecurrenceFrequency.WEEKLY
            and not self.days_of_week
        ):
            raise ValueError(
                "Weekly recurrence requires at least one weekday."
            )

        return self


class RecurrenceUpdateRequest(BaseModel):
    frequency: RecurrenceFrequency | None = None

    interval: int | None = Field(
        default=None,
        ge=1,
    )

    days_of_week: list[int] | None = None

    day_of_month: int | None = Field(
        default=None,
        ge=1,
        le=31,
    )

    starts_on: date | None = None
    ends_on: date | None = None

    timezone: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )

    @field_validator("days_of_week")
    @classmethod
    def validate_days_of_week(
        cls,
        value: list[int] | None,
    ) -> list[int] | None:
        if value is None:
            return value

        if not value:
            raise ValueError(
                "days_of_week cannot be an empty list."
            )

        if any(day < 0 or day > 6 for day in value):
            raise ValueError(
                "Weekdays must be between 0 (Monday) and 6 (Sunday)."
            )

        if len(value) != len(set(value)):
            raise ValueError(
                "Duplicate weekdays are not allowed."
            )

        return sorted(value)

    @model_validator(mode="after")
    def validate_dates(self):
        if (
            self.starts_on is not None
            and self.ends_on is not None
            and self.ends_on < self.starts_on
        ):
            raise ValueError(
                "ends_on cannot be earlier than starts_on."
            )

        return self


class RecurrenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    task_id: UUID

    frequency: RecurrenceFrequency
    interval: int

    days_of_week: list[int] | None
    day_of_month: int | None

    starts_on: date
    ends_on: date | None

    timezone: str


class OccurrenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    task_id: UUID

    occurrence_date: date

    status: TaskStatus
    completed_at: datetime | None

    created_at: datetime





class OccurrenceGenerationRequest(BaseModel):
    start_date: date
    end_date: date

    @model_validator(mode="after")
    def validate_date_range(self):
        if self.end_date < self.start_date:
            raise ValueError(
                "End date cannot be earlier than start date."
            )

        if (self.end_date - self.start_date).days > 366:
            raise ValueError(
                "Occurrence generation is limited to 366 days."
            )

        return self


class OccurrenceStatusUpdateRequest(BaseModel):
    status: TaskStatus    