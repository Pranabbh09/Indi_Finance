from fastapi import Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
import firebase_admin
from firebase_admin import auth as firebase_auth, credentials
from config import get_settings
import logging
import os

logger = logging.getLogger(__name__)

security = HTTPBearer(auto_error=False)

# Initialize Firebase Admin SDK (once)
_firebase_initialized = False


def _ensure_firebase():
    global _firebase_initialized
    if not _firebase_initialized:
        settings = get_settings()
        sa_path = settings.firebase_service_account
        if not os.path.isabs(sa_path):
            sa_path = os.path.join(os.path.dirname(__file__), "..", sa_path)
        cred = credentials.Certificate(sa_path)
        # projectId override: token audience uses finance-345b0, but service account
        # may be from a different project. JWT verification uses Google's shared public
        # keys so only the projectId for audience-checking matters here.
        options = {}
        if settings.firebase_project_id:
            options["projectId"] = settings.firebase_project_id
        firebase_admin.initialize_app(cred, options)
        _firebase_initialized = True
        logger.info(f"Firebase Admin SDK initialized (project: {settings.firebase_project_id or 'from SA'})")


def verify_firebase_token(token: str) -> dict:
    """Verify a Firebase ID token and return the decoded claims."""
    _ensure_firebase()
    try:
        decoded = firebase_auth.verify_id_token(token)
        return decoded
    except firebase_auth.ExpiredIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except firebase_auth.InvalidIdTokenError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        logger.error(f"Token verification failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication failed: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    """FastAPI dependency: extract authenticated user from Firebase ID token.
    Use as: user = Depends(get_current_user)
    Returns: {"uid": "user-id", "email": "...", ...}
    """
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return verify_firebase_token(credentials.credentials)


async def get_current_user_from_query(
    token: str = Query(..., description="Firebase ID token"),
) -> dict:
    """For SSE endpoints where EventSource can't send headers.
    Token is passed as query parameter.
    """
    return verify_firebase_token(token)


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[dict]:
    """Optional auth — returns None if not authenticated."""
    if credentials is None:
        return None
    try:
        return verify_firebase_token(credentials.credentials)
    except HTTPException:
        return None
