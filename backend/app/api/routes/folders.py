from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user
from app.db.database import get_db
from app.models.user import User

from app.schemas.folder import (
    FolderCreateRequest,
    FolderRenameRequest,
    FolderMoveRequest,
    FolderResponse,
)

from app.services import folder_service
from app.services.exceptions import (
    ResourceNotFoundError,
    InvalidOperationError,
)


router = APIRouter()


# ---------------------------------------------------------
# CREATE FOLDER
# ---------------------------------------------------------

@router.post(
    "/",
    response_model=FolderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_folder(
    payload: FolderCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        folder = folder_service.create_folder(
            db=db,
            user_id=current_user.id,
            name=payload.name,
            parent_id=payload.parent_id,
        )

        db.commit()
        db.refresh(folder)

        return folder

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except InvalidOperationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A folder with this name already exists in this location.",
        )


# ---------------------------------------------------------
# LIST FOLDERS
# ---------------------------------------------------------

@router.get(
    "/",
    response_model=list[FolderResponse],
)
def list_folders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return folder_service.list_folders(
        db=db,
        user_id=current_user.id,
    )


# ---------------------------------------------------------
# GET SINGLE FOLDER
# ---------------------------------------------------------

@router.get(
    "/{folder_id}",
    response_model=FolderResponse,
)
def get_folder(
    folder_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        return folder_service.get_folder(
            db=db,
            user_id=current_user.id,
            folder_id=folder_id,
        )

    except ResourceNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )


# ---------------------------------------------------------
# RENAME FOLDER
# ---------------------------------------------------------

@router.patch(
    "/{folder_id}",
    response_model=FolderResponse,
)
def rename_folder(
    folder_id: UUID,
    payload: FolderRenameRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        folder = folder_service.rename_folder(
            db=db,
            user_id=current_user.id,
            folder_id=folder_id,
            new_name=payload.name,
        )

        db.commit()
        db.refresh(folder)

        return folder

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except InvalidOperationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A folder with this name already exists in this location.",
        )


# ---------------------------------------------------------
# MOVE FOLDER
# ---------------------------------------------------------

@router.patch(
    "/{folder_id}/move",
    response_model=FolderResponse,
)
def move_folder(
    folder_id: UUID,
    payload: FolderMoveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        folder = folder_service.move_folder(
            db=db,
            user_id=current_user.id,
            folder_id=folder_id,
            new_parent_id=payload.parent_id,
        )

        db.commit()
        db.refresh(folder)

        return folder

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except InvalidOperationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A folder with this name already exists in the destination.",
        )


# ---------------------------------------------------------
# DELETE FOLDER
# ---------------------------------------------------------

@router.delete(
    "/{folder_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_folder(
    folder_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        folder_service.delete_folder(
            db=db,
            user_id=current_user.id,
            folder_id=folder_id,
        )

        db.commit()

        return Response(status_code=status.HTTP_204_NO_CONTENT)

    except ResourceNotFoundError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The folder could not be deleted.",
        )