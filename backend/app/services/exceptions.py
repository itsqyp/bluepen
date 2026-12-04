class ResourceNotFoundError(Exception):
    """Raised when a requested resource does not exist or is inaccessible."""


class InvalidOperationError(Exception):
    """Raised when an operation violates application rules."""


class DuplicateResourceError(Exception):
    """Raised when attempting to create an already existing resource."""


class AuthenticationError(Exception):
    """Raised when authentication credentials are invalid."""