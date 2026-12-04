"""Enforce file and folder ownership

Revision ID: ebb1805cf3c8
Revises: b1f377c714c7
Create Date: 2026-12-04 17:54:07.455458

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'ebb1805cf3c8'
down_revision: Union[str, Sequence[str], None] = 'b1f377c714c7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # Remove previous foreign keys.
    op.drop_constraint(
        op.f('files_folder_id_fkey'),
        'files',
        type_='foreignkey',
    )

    op.drop_constraint(
        op.f('folders_parent_id_fkey'),
        'folders',
        type_='foreignkey',
    )

    # Create the unique constraint first.
    # Composite foreign keys depend on this constraint.
    op.create_unique_constraint(
        'uq_folders_id_user_id',
        'folders',
        ['id', 'user_id'],
    )

    # A file can only belong to a folder owned by the same user.
    op.create_foreign_key(
        'fk_files_folder_owner',
        'files',
        'folders',
        ['folder_id', 'user_id'],
        ['id', 'user_id'],
        ondelete='SET NULL (folder_id)',
    )

    # A folder can only have a parent owned by the same user.
    op.create_foreign_key(
        'fk_folders_parent_owner',
        'folders',
        'folders',
        ['parent_id', 'user_id'],
        ['id', 'user_id'],
        ondelete='CASCADE',
    )

def downgrade() -> None:
    """Downgrade schema."""

    # Remove composite foreign keys first.
    op.drop_constraint(
        'fk_files_folder_owner',
        'files',
        type_='foreignkey',
    )

    op.drop_constraint(
        'fk_folders_parent_owner',
        'folders',
        type_='foreignkey',
    )

    # Restore the original foreign keys.
    op.create_foreign_key(
        op.f('folders_parent_id_fkey'),
        'folders',
        'folders',
        ['parent_id'],
        ['id'],
        ondelete='CASCADE',
    )

    op.create_foreign_key(
        op.f('files_folder_id_fkey'),
        'files',
        'folders',
        ['folder_id'],
        ['id'],
        ondelete='SET NULL',
    )

    # Remove the composite unique constraint last.
    op.drop_constraint(
        'uq_folders_id_user_id',
        'folders',
        type_='unique',
    )