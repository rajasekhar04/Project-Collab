from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user, get_current_contributor_or_admin, check_project_access, check_download_permission
from app.models.models import Project, User, UploadedDocument
from app.schemas import schemas
from app.services.document_service import DocumentService
from app.services.ai_service import ai_service
from app.core.config import settings
import os

router = APIRouter(prefix="/documents", tags=["documents"])

async def process_document_background(document_id: int):
    """Background task to process document"""
    from app.core.database import SessionLocal
    
    db = SessionLocal()
    try:
        document = db.query(UploadedDocument).filter(UploadedDocument.id == document_id).first()
        if not document:
            return
        
        # Extract text
        extracted_text = DocumentService.extract_text(document.file_path, document.file_type)
        
        if extracted_text:
            document.extracted_text = extracted_text
            
            # Generate AI analysis
            ai_analysis = await ai_service.analyze_document(extracted_text, document.filename)
            
            document.ai_summary = ai_analysis.get('summary')
            document.embedding = ai_analysis.get('embedding')
            
            db.commit()
    finally:
        db.close()

@router.post("/upload/{project_id}", response_model=schemas.UploadedDocument)
async def upload_document(
    project_id: int,
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_contributor_or_admin)
):
    """Upload document to project (Contributors and Admins only)"""
    # Check project exists
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check if user can upload (owner or admin)
    if not check_project_access(current_user, project, require_owner=True):
        raise HTTPException(status_code=403, detail="You don't have permission to upload to this project")
    
    # Validate file
    is_valid, file_type = DocumentService.validate_file(file.filename)
    if not is_valid:
        raise HTTPException(status_code=400, detail=file_type)
    
    # Save file
    success, file_path, safe_filename = await DocumentService.save_file(
        file, settings.DOCUMENTS_PATH, project_id
    )
    
    if not success:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {file_path}")
    
    # Create database record
    document = UploadedDocument(
        project_id=project_id,
        filename=safe_filename,
        file_path=file_path,
        file_type=file_type,
        file_size=os.path.getsize(file_path) if os.path.exists(file_path) else 0,
        uploaded_by=current_user.id
    )
    
    db.add(document)
    db.commit()
    db.refresh(document)
    
    # Process in background
    if background_tasks:
        background_tasks.add_task(process_document_background, document.id)
    
    return document

@router.get("/project/{project_id}", response_model=List[schemas.UploadedDocument])
async def list_project_documents(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all documents for a project"""
    # Check project exists and user has access
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not check_project_access(current_user, project):
        raise HTTPException(status_code=403, detail="Access denied")
    
    documents = db.query(UploadedDocument).filter(
        UploadedDocument.project_id == project_id
    ).all()
    
    return documents

@router.get("/{document_id}", response_model=schemas.UploadedDocument)
async def get_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get document details"""
    document = db.query(UploadedDocument).filter(UploadedDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check project access
    project = db.query(Project).filter(Project.id == document.project_id).first()
    if not check_project_access(current_user, project):
        raise HTTPException(status_code=403, detail="Access denied")
    
    return document

@router.get("/{document_id}/content")
async def get_document_content(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get document content (download)"""
    document = db.query(UploadedDocument).filter(UploadedDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check project access
    project = db.query(Project).filter(Project.id == document.project_id).first()
    if not check_download_permission(current_user, project):
        raise HTTPException(status_code=403, detail="You don't have permission to download documents")
    
    # Return file content or path
    if os.path.exists(document.file_path):
        from fastapi.responses import FileResponse
        return FileResponse(
            document.file_path,
            filename=document.filename,
            media_type='application/octet-stream'
        )
    else:
        raise HTTPException(status_code=404, detail="File not found on disk")

@router.delete("/{document_id}")
async def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete document (Owner or Admin only)"""
    document = db.query(UploadedDocument).filter(UploadedDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check project access
    project = db.query(Project).filter(Project.id == document.project_id).first()
    if not check_project_access(current_user, project, require_owner=True):
        raise HTTPException(status_code=403, detail="You don't have permission to delete this document")
    
    # Delete file from disk
    try:
        if os.path.exists(document.file_path):
            os.remove(document.file_path)
    except:
        pass
    
    # Delete from database
    db.delete(document)
    db.commit()
    
    return {"message": "Document deleted successfully"}

