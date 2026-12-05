from app.storage.file_local import FileLocalStorage


_file_storage: FileLocalStorage | None = None


def get_file_storage() -> FileLocalStorage:
    """
    Return the shared general file-storage instance.
    """

    global _file_storage

    if _file_storage is None:
        _file_storage = FileLocalStorage()

    return _file_storage