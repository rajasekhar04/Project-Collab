from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.models import User
from app.schemas import schemas
from app.services.search_service import SearchService

router = APIRouter(prefix="/search", tags=["search"])

@router.get("/all")
async def search_all(
    q: Optional[str] = Query(None, description="Search query"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 50
):
    """Universal search across projects, collections, and documents"""
    results = await SearchService.search_all(db, q, current_user, limit)
    return results

@router.post("/", response_model=List[schemas.SearchResult])
async def search_projects(
    filters: schemas.SearchFilters,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 50
):
    """Semantic search across projects"""
    results = await SearchService.search_projects(db, filters, current_user, limit)
    return results

@router.get("/documents/{project_id}", response_model=List[schemas.UploadedDocument])
async def search_documents(
    project_id: int,
    query: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 10
):
    """Search documents within a project"""
    documents = SearchService.search_documents(db, project_id, query, limit)
    return documents

