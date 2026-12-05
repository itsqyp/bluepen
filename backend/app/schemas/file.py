from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class FileMoveRequest(BaseModel):
    folder_id: UUID | None = None


class FileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    folder_id: UUID | None

    original_filename: str
    storage_provider: str
    mime_type: str
    file_size_bytes: int

    checksum_sha256: str | None

    created_at: datetime
    updated_at: datetime