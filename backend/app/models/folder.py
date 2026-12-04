import uuid
from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    String,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Folder(Base):
    __tablename__ = "folders"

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
        nullable=True,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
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
        back_populates="folders",
    )

    parent: Mapped["Folder | None"] = relationship(
        back_populates="children",
        remote_side=lambda: [Folder.id, Folder.user_id],
    )

    children: Mapped[list["Folder"]] = relationship(
        back_populates="parent",
        cascade="all, delete-orphan",
    )

    files: Mapped[list["File"]] = relationship(
        back_populates="folder",
    )

    __table_args__ = (
        # Required as the target of composite foreign keys.
        UniqueConstraint(
            "id",
            "user_id",
            name="uq_folders_id_user_id",
        ),

        # Parent folder must belong to the same user.
        ForeignKeyConstraint(
            ["parent_id", "user_id"],
            ["folders.id", "folders.user_id"],
            ondelete="CASCADE",
            name="fk_folders_parent_owner",
        ),

        # Root folders: unique names per user.
        Index(
            "uq_folders_root_name",
            "user_id",
            "name",
            unique=True,
            postgresql_where=parent_id.is_(None),
        ),

        # Nested folders: unique names within the same parent.
        Index(
            "uq_folders_nested_name",
            "user_id",
            "parent_id",
            "name",
            unique=True,
            postgresql_where=parent_id.is_not(None),
        ),
    )

    def __repr__(self) -> str:
        return f"<Folder(id={self.id}, name={self.name})>"