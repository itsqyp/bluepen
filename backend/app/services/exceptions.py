class ResourceNotFoundError(Exception):
    """Raised when a requested resource does not exist or is inaccessible."""


class InvalidOperationError(Exception):
    """Raised when an operation violates application rules."""