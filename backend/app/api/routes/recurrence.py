from uuid import UUID
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.recurrence import (
    RecurrenceCreateRequest,
    RecurrenceUpdateRequest,
    RecurrenceResponse,
    OccurrenceResponse,
    OccurrenceGenerationRequest,
    OccurrenceStatusUpdateRequest,
)
from app.services import recurrence_service
from app.services.exceptions import (
    InvalidOperationError,
    ResourceNotFoundError,
)


router = APIRouter()


@router.post(
    "/tasks/{task_id}/recurrence",
    response_model=RecurrenceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_recurrence(
    task_id: UUID,
    request: RecurrenceCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Create recurrence rules for a task."""

    try:
        recurrence = recurrence_service.create_recurrence(
            db=db,
            task_id=task_id,
            user_id=current_user.id,
            recurrence_data=request.model_dump(),
        )

        db.commit()
        db.refresh(recurrence)

        return recurrence

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except InvalidOperationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A recurrence already exists or a database constraint was violated.",
        ) from exc


@router.get(
    "/tasks/{task_id}/recurrence",
    response_model=RecurrenceResponse,
)
def get_recurrence(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get recurrence rules for a task."""

    try:
        return recurrence_service.get_recurrence(
            db=db,
            task_id=task_id,
            user_id=current_user.id,
        )

    except ResourceNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.patch(
    "/tasks/{task_id}/recurrence",
    response_model=RecurrenceResponse,
)
def update_recurrence(
    task_id: UUID,
    request: RecurrenceUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update recurrence rules for a task."""

    update_data = request.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update fields were provided.",
        )

    try:
        recurrence = recurrence_service.update_recurrence(
            db=db,
            task_id=task_id,
            user_id=current_user.id,
            update_data=update_data,
        )

        db.commit()
        db.refresh(recurrence)

        return recurrence

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except InvalidOperationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to update recurrence because of a database constraint.",
        ) from exc


@router.delete(
    "/tasks/{task_id}/recurrence",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_recurrence(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Delete recurrence rules for a task."""

    try:
        recurrence_service.delete_recurrence(
            db=db,
            task_id=task_id,
            user_id=current_user.id,
        )

        db.commit()

        return Response(status_code=status.HTTP_204_NO_CONTENT)

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to delete recurrence.",
        ) from exc


@router.post(
    "/tasks/{task_id}/occurrences/generate",
    response_model=list[OccurrenceResponse],
    status_code=status.HTTP_201_CREATED,
)
def generate_occurrences(
    task_id: UUID,
    request: OccurrenceGenerationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Generate missing occurrences within a date range."""

    try:
        occurrences = recurrence_service.generate_occurrences(
            db=db,
            task_id=task_id,
            user_id=current_user.id,
            start_date=request.start_date,
            end_date=request.end_date,
        )

        db.commit()

        for occurrence in occurrences:
            db.refresh(occurrence)

        return occurrences

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except InvalidOperationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to generate occurrences because of a database constraint.",
        ) from exc


@router.get(
    "/tasks/{task_id}/occurrences",
    response_model=list[OccurrenceResponse],
)
def get_occurrences(
    task_id: UUID,
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List occurrences for a task, optionally filtered by date."""

    try:
        return recurrence_service.list_occurrences(
            db=db,
            task_id=task_id,
            user_id=current_user.id,
            start_date=start_date,
            end_date=end_date,
        )

    except ResourceNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except InvalidOperationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.patch(
    "/tasks/{task_id}/occurrences/{occurrence_id}",
    response_model=OccurrenceResponse,
)
def update_occurrence_status(
    task_id: UUID,
    occurrence_id: UUID,
    request: OccurrenceStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update the status of an individual occurrence."""

    try:
        occurrence = recurrence_service.update_occurrence_status(
            db=db,
            task_id=task_id,
            occurrence_id=occurrence_id,
            user_id=current_user.id,
            new_status=request.status,
        )

        db.commit()
        db.refresh(occurrence)

        return occurrence

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to update occurrence.",
        ) from exc