import logging
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File as FastAPIFile,
    Form,
    HTTPException,
    Query,
    Response,
    UploadFile,
    status,
)
from fastapi.responses import StreamingResponse
from urllib.parse import quote
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_active_user
from app.core.config import settings
from app.db.database import get_db
from app.models.user import User

from app.schemas.file import (
    FileMoveRequest,
    FileResponse,
)

from app.services import file_service
from app.services.exceptions import (
    InvalidOperationError,
    ResourceNotFoundError,
)

from app.storage.file_storage import get_file_storage


logger = logging.getLogger(__name__)

router = APIRouter()


# ---------------------------------------------------------
# UPLOAD FILE
# ---------------------------------------------------------

@router.post(
    "/",
    response_model=FileResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_file(
    uploaded_file: UploadFile = FastAPIFile(...),
    folder_id: UUID | None = Form(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    storage_key = None

    try:
        if not uploaded_file.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Filename is required.",
            )

        # Read at most one byte beyond the configured limit.
        content = await uploaded_file.read(
            settings.FILE_STORAGE_MAX_SIZE_BYTES + 1
        )

        file = file_service.register_uploaded_file(
            db=db,
            user_id=current_user.id,
            content=content,
            original_filename=uploaded_file.filename,
            mime_type=uploaded_file.content_type or "application/octet-stream",
            folder_id=folder_id,
        )

        storage_key = file.storage_key

        db.commit()
        db.refresh(file)

        return file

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

        if storage_key:
            try:
                get_file_storage().delete(storage_key)
            except Exception:
                logger.exception(
                    "Could not clean up uploaded file after database failure."
                )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="File metadata could not be registered.",
        ) from exc

    except Exception:
        db.rollback()

        if storage_key:
            try:
                get_file_storage().delete(storage_key)
            except Exception:
                logger.exception(
                    "Could not clean up uploaded file after upload failure."
                )

        raise

    finally:
        await uploaded_file.close()


# ---------------------------------------------------------
# LIST FILES
# ---------------------------------------------------------

@router.get(
    "/",
    response_model=list[FileResponse],
)
def list_files(
    folder_id: UUID | None = Query(default=None),
    include_all: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return file_service.list_files(
        db=db,
        user_id=current_user.id,
        folder_id=folder_id,
        include_all=include_all,
    )


# ---------------------------------------------------------
# GET SINGLE FILE
# ---------------------------------------------------------

@router.get(
    "/{file_id}",
    response_model=FileResponse,
)
def get_file(
    file_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        return file_service.get_file(
            db=db,
            user_id=current_user.id,
            file_id=file_id,
        )

    except ResourceNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


# ---------------------------------------------------------
# MOVE FILE
# ---------------------------------------------------------

@router.patch(
    "/{file_id}/move",
    response_model=FileResponse,
)
def move_file(
    file_id: UUID,
    payload: FileMoveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        file = file_service.move_file(
            db=db,
            user_id=current_user.id,
            file_id=file_id,
            new_folder_id=payload.folder_id,
        )

        db.commit()
        db.refresh(file)

        return file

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
            detail="File could not be moved.",
        ) from exc

# ---------------------------------------------------------
# DOWNLOAD FILE
# ---------------------------------------------------------

@router.get(
    "/{file_id}/download",
    response_class=StreamingResponse,
)
def download_file(
    file_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        file = file_service.get_file(
            db=db,
            user_id=current_user.id,
            file_id=file_id,
        )

        content = file_service.get_file_content(file)

        return StreamingResponse(
            iter([content]),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": (
                    f"attachment; filename*=UTF-8''"
                    f"{quote(file.original_filename, safe='')}"
                ),
                "Content-Length": str(len(content)),
            },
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


# ---------------------------------------------------------
# DELETE FILE
# ---------------------------------------------------------

@router.delete(
    "/{file_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_file(
    file_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    try:
        storage_provider, storage_key = file_service.delete_file(
            db=db,
            user_id=current_user.id,
            file_id=file_id,
        )

        db.commit()

        # Delete the physical object after metadata is committed.
        if storage_provider == settings.STORAGE_PROVIDER.lower():
            try:
                get_file_storage().delete(storage_key)

            except Exception:
                logger.exception(
                    "Database record was deleted, but physical file "
                    "cleanup failed."
                )

        else:
            logger.error(
                "File metadata was deleted, but storage cleanup was "
                "skipped because the configured provider does not "
                "match the file's recorded provider. "
                "Recorded provider: %s",
                storage_provider,
            )

        return Response(
            status_code=status.HTTP_204_NO_CONTENT
        )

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
            detail="File could not be deleted.",
        ) from exc