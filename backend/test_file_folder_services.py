
import sys
import uuid

from pathlib import Path

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import configure_mappers

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.db.database import SessionLocal
from app.models.user import User
from app.models.folder import Folder
from app.models.file import File
from app.services.exceptions import (
    InvalidOperationError,
    ResourceNotFoundError,
)
from app.services.folder_service import (
    create_folder,
    rename_folder,
    move_folder,
    delete_folder,
)
from app.services.file_service import (
    register_file,
    move_file,
    delete_file,
)


def run_tests():
    configure_mappers()

    with SessionLocal() as db:
        transaction = db.begin()

        try:
            unique_id = uuid.uuid4().hex

            # -------------------------------------------------
            # 1. Create two test users
            # -------------------------------------------------

            user_a = User(
                username=f"test_a_{unique_id}",
                email=f"test_a_{unique_id}@example.com",
                hashed_password="test-password",
            )

            user_b = User(
                username=f"test_b_{unique_id}",
                email=f"test_b_{unique_id}@example.com",
                hashed_password="test-password",
            )

            db.add_all([user_a, user_b])
            db.flush()

            user_a_id = user_a.id
            user_b_id = user_b.id

            print("[PASS] Test users created.")

            # -------------------------------------------------
            # 2. Create folders
            # -------------------------------------------------

            root = create_folder(
                db,
                user_a_id,
                "Documents",
            )

            child = create_folder(
                db,
                user_a_id,
                "Projects",
                root.id,
            )

            grandchild = create_folder(
                db,
                user_a_id,
                "BluePen",
                child.id,
            )

            db.flush()

            root_id = root.id
            child_id = child.id
            grandchild_id = grandchild.id

            print("[PASS] Root and nested folders created.")

            # -------------------------------------------------
            # 3. Rename folder
            # -------------------------------------------------

            renamed = rename_folder(
                db,
                user_a_id,
                child_id,
                "Work",
            )

            assert renamed.name == "Work"

            print("[PASS] Folder renamed.")

            # -------------------------------------------------
            # 4. Move folder
            # -------------------------------------------------

            another_root = create_folder(
                db,
                user_a_id,
                "Archive",
            )

            another_root_id = another_root.id

            moved = move_folder(
                db,
                user_a_id,
                child_id,
                another_root_id,
            )

            assert moved.parent_id == another_root_id

            print("[PASS] Folder moved.")

            # Move it back before testing the hierarchy.
            move_folder(
                db,
                user_a_id,
                child_id,
                root_id,
            )

            # -------------------------------------------------
            # 5. Prevent circular folder hierarchy
            # -------------------------------------------------

            try:
                move_folder(
                    db,
                    user_a_id,
                    root_id,
                    grandchild_id,
                )
                raise AssertionError(
                    "A circular folder hierarchy was allowed."
                )

            except InvalidOperationError:
                print("[PASS] Circular folder movement rejected.")

            # -------------------------------------------------
            # 6. Prevent cross-user folder access
            # -------------------------------------------------

            try:
                create_folder(
                    db,
                    user_b_id,
                    "Unauthorized",
                    root_id,
                )
                raise AssertionError(
                    "Cross-user folder access was allowed."
                )

            except ResourceNotFoundError:
                print("[PASS] Cross-user folder access rejected.")

            # -------------------------------------------------
            # 7. Enforce unique folder names
            # -------------------------------------------------

            try:
                with db.begin_nested():
                    create_folder(
                        db,
                        user_a_id,
                        "Documents",
                    )

                raise AssertionError(
                    "Duplicate root folder name was allowed."
                )

            except IntegrityError:
                print("[PASS] Duplicate folder name rejected.")

            # -------------------------------------------------
            # 8. Register a file
            # -------------------------------------------------

            registered_file = register_file(
                db=db,
                user_id=user_a_id,
                original_filename="notes.txt",
                storage_key=f"test/{unique_id}/notes.txt",
                storage_provider="local",
                mime_type="text/plain",
                file_size_bytes=1024,
                folder_id=child_id,
                checksum_sha256=None,
            )

            file_id = registered_file.id

            assert registered_file.folder_id == child_id

            print("[PASS] File registered.")

            # -------------------------------------------------
            # 9. Move a file
            # -------------------------------------------------

            moved_file = move_file(
                db,
                user_a_id,
                file_id,
                another_root_id,
            )

            assert moved_file.folder_id == another_root_id

            print("[PASS] File moved.")

            # -------------------------------------------------
            # 10. Prevent cross-user file access
            # -------------------------------------------------

            try:
                move_file(
                    db,
                    user_b_id,
                    file_id,
                    None,
                )

                raise AssertionError(
                    "Cross-user file access was allowed."
                )

            except ResourceNotFoundError:
                print("[PASS] Cross-user file access rejected.")

            # -------------------------------------------------
            # 11. Create a file inside the nested folder
            # -------------------------------------------------

            nested_file = register_file(
                db=db,
                user_id=user_a_id,
                original_filename="nested.txt",
                storage_key=f"test/{unique_id}/nested.txt",
                storage_provider="local",
                mime_type="text/plain",
                file_size_bytes=512,
                folder_id=grandchild_id,
            )

            nested_file_id = nested_file.id

            print("[PASS] Nested file registered.")

            # -------------------------------------------------
            # 12. Delete the root folder
            # -------------------------------------------------

            delete_folder(
                db,
                user_a_id,
                root_id,
            )

            db.expire_all()

            remaining_folders = db.execute(
                select(Folder).where(
                    Folder.user_id == user_a_id,
                    Folder.id.in_([
                        root_id,
                        child_id,
                        grandchild_id,
                    ]),
                )
            ).scalars().all()

            assert len(remaining_folders) == 0

            print("[PASS] Folder subtree deleted.")

            # Files should remain but become unassigned.
            preserved_file = db.execute(
                select(File).where(File.id == nested_file_id)
            ).scalar_one()

            assert preserved_file.folder_id is None

            print("[PASS] Files preserved after folder deletion.")

            # -------------------------------------------------
            # 13. Delete a file
            # -------------------------------------------------

            storage_provider, storage_key = delete_file(
                db,
                user_a_id,
                file_id,
            )

            assert storage_provider == "local"
            assert storage_key == f"test/{unique_id}/notes.txt"

            deleted_file = db.execute(
                select(File).where(File.id == file_id)
            ).scalar_one_or_none()

            assert deleted_file is None

            print("[PASS] File deleted and storage information returned.")

            # -------------------------------------------------
            # 14. Roll back all test records
            # -------------------------------------------------

            transaction.rollback()

            print("\nAll file and folder service tests passed!")
            print("Test database records were rolled back.")

        except Exception:
            transaction.rollback()
            raise


if __name__ == "__main__":
    run_tests()
