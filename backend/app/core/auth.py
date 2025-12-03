from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.models import User, UserRole
from typing import Optional

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    token = credentials.credentials
    payload = decode_access_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
        )
    
    user_id: int = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user",
        )
    
    return user

async def get_current_active_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required",
        )
    return current_user

async def get_current_contributor_or_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    if current_user.role not in [UserRole.ADMIN, UserRole.CONTRIBUTOR]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Contributor or Admin privileges required",
        )
    return current_user

def check_project_access(user: User, project, require_owner: bool = False) -> bool:
    """Check if user has access to a project"""
    # Admins have access to everything
    if user.role == UserRole.ADMIN:
        return True
    
    # If require_owner, check if user is the creator
    if require_owner:
        return project.creator_id == user.id
    
    # Public projects are accessible to everyone
    if project.is_public:
        return True
    
    # Check if user is in the same company
    if user.company_id == project.company_id:
        return True
    
    return False

def check_download_permission(user: User, project) -> bool:
    """Check if user can download from a project"""
    # Viewers cannot download
    if user.role == UserRole.VIEWER:
        return False
    
    # Admins and Contributors can download
    if user.role in [UserRole.ADMIN, UserRole.CONTRIBUTOR]:
        # Check project access
        return check_project_access(user, project, require_owner=False)
    
    return False

