from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user, get_current_contributor_or_admin
from app.models.document_collections import DocumentCollection, CollectionDocument
from app.schemas.document_collections import (
    DocumentCollection as DocumentCollectionSchema,
    DocumentCollectionCreate,
    DocumentCollectionUpdate,
    DocumentCollectionWithDetails,
    CollectionDocument as CollectionDocumentSchema
)
from app.services.document_service import DocumentService
from app.services.ai_service import ai_service
from app.core.config import settings
from app.models.models import User
import os

router = APIRouter(prefix="/document-library", tags=["document-library"])

async def process_collection_document_background(document_id: int):
    """Background task to process collection document"""
    from app.core.database import SessionLocal
    
    db = SessionLocal()
    try:
        document = db.query(CollectionDocument).filter(CollectionDocument.id == document_id).first()
        if not document:
            return
        
        # Extract text
        extracted_text = DocumentService.extract_text(document.file_path, document.file_type)
        
        if extracted_text:
            document.extracted_text = extracted_text
            
            # Generate AI analysis with formatted insights and embedding
            ai_analysis = await ai_service.analyze_document(extracted_text, document.filename)
            
            document.ai_summary = ai_analysis.get('summary')
            document.ai_insights = ai_analysis.get('insights')
            document.embedding = ai_analysis.get('embedding')
            
            db.commit()
    finally:
        db.close()

@router.get("/", response_model=List[DocumentCollectionSchema])
async def list_collections(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
):
    """List document collections based on user role and permissions"""
    query = db.query(DocumentCollection)
    
    # Apply role-based filtering
    if current_user.role.value != "admin":
        from sqlalchemy import or_
        query = query.filter(
            or_(
                DocumentCollection.is_public == True,
                DocumentCollection.company_id == current_user.company_id
            )
        )
    
    collections = query.offset(skip).limit(limit).all()
    return collections

@router.get("/{collection_id}", response_model=DocumentCollectionWithDetails)
async def get_collection(
    collection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get collection with documents"""
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    # Check access
    if current_user.role.value != "admin":
        if not collection.is_public and collection.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="Access denied")
    
    collection_dict = DocumentCollectionSchema.from_orm(collection).dict()
    collection_dict['document_count'] = len(collection.documents)
    collection_dict['documents'] = collection.documents
    
    return collection_dict

@router.post("/", response_model=DocumentCollectionSchema)
async def create_collection(
    collection_data: DocumentCollectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_contributor_or_admin)
):
    """Create new document collection (Contributors and Admins only)"""
    from app.models.models import Domain, Category, TechStack, Technology, Methodology
    
    # Handle custom technology
    technology_id = collection_data.technology_id
    if collection_data.custom_technology and collection_data.custom_technology.strip():
        existing_tech = db.query(Technology).filter(Technology.name == collection_data.custom_technology).first()
        if existing_tech:
            technology_id = existing_tech.id
        else:
            new_tech = Technology(name=collection_data.custom_technology, description=f"Added by {current_user.username}")
            db.add(new_tech)
            db.flush()
            technology_id = new_tech.id
    
    # Handle custom methodology
    methodology_id = collection_data.methodology_id
    if collection_data.custom_methodology and collection_data.custom_methodology.strip():
        existing_method = db.query(Methodology).filter(Methodology.name == collection_data.custom_methodology).first()
        if existing_method:
            methodology_id = existing_method.id
        else:
            new_method = Methodology(name=collection_data.custom_methodology, description=f"Added by {current_user.username}")
            db.add(new_method)
            db.flush()
            methodology_id = new_method.id
    
    collection = DocumentCollection(
        name=collection_data.name,
        description=collection_data.description,
        is_public=collection_data.is_public,
        technology_id=technology_id,
        methodology_id=methodology_id,
        company_id=current_user.company_id,
        creator_id=current_user.id
    )
    
    db.add(collection)
    db.flush()
    
    # Handle custom domains
    domain_ids = list(collection_data.domain_ids) if collection_data.domain_ids else []
    if collection_data.custom_domains:
        for custom_domain in collection_data.custom_domains:
            if custom_domain and custom_domain.strip():
                existing_domain = db.query(Domain).filter(Domain.name == custom_domain).first()
                if existing_domain:
                    domain_ids.append(existing_domain.id)
                else:
                    new_domain = Domain(name=custom_domain, description=f"Added by {current_user.username}")
                    db.add(new_domain)
                    db.flush()
                    domain_ids.append(new_domain.id)
    
    # Add domains
    if domain_ids:
        domains = db.query(Domain).filter(Domain.id.in_(domain_ids)).all()
        collection.domains = domains
    
    # Add categories
    if collection_data.category_ids:
        categories = db.query(Category).filter(Category.id.in_(collection_data.category_ids)).all()
        collection.categories = categories
    
    # Add tech stacks
    if collection_data.tech_stack_ids:
        tech_stacks = db.query(TechStack).filter(TechStack.id.in_(collection_data.tech_stack_ids)).all()
        collection.tech_stacks = tech_stacks
    
    db.commit()
    db.refresh(collection)
    
    return collection

@router.put("/{collection_id}", response_model=DocumentCollectionSchema)
async def update_collection(
    collection_id: int,
    collection_data: DocumentCollectionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update collection (Creator or Admin only)"""
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    # Check if user can edit
    if current_user.role.value != "admin" and collection.creator_id != current_user.id:
        raise HTTPException(status_code=403, detail="You don't have permission to edit this collection")
    
    # Update fields
    if collection_data.name is not None:
        collection.name = collection_data.name
    if collection_data.description is not None:
        collection.description = collection_data.description
    if collection_data.is_public is not None:
        collection.is_public = collection_data.is_public
    
    db.commit()
    db.refresh(collection)
    
    return collection

@router.delete("/{collection_id}")
async def delete_collection(
    collection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete collection (Creator or Admin only)"""
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    # Check if user can delete
    if current_user.role.value != "admin" and collection.creator_id != current_user.id:
        raise HTTPException(status_code=403, detail="You don't have permission to delete this collection")
    
    db.delete(collection)
    db.commit()
    
    return {"message": "Collection deleted successfully"}

@router.post("/{collection_id}/upload", response_model=CollectionDocumentSchema)
async def upload_document_to_collection(
    collection_id: int,
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_contributor_or_admin)
):
    """Upload document to collection"""
    # Check collection exists
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    # Check if user can upload (owner or admin or same company)
    if current_user.role.value != "admin":
        if collection.creator_id != current_user.id and collection.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="You don't have permission to upload to this collection")
    
    # Validate file
    is_valid, file_type = DocumentService.validate_file(file.filename)
    if not is_valid:
        raise HTTPException(status_code=400, detail=file_type)
    
    # Save file
    success, file_path, safe_filename = await DocumentService.save_file(
        file, settings.DOCUMENTS_PATH, f"collection_{collection_id}"
    )
    
    if not success:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {file_path}")
    
    # Create database record
    document = CollectionDocument(
        collection_id=collection_id,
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
        background_tasks.add_task(process_collection_document_background, document.id)
    
    return document

@router.get("/{collection_id}/documents", response_model=List[CollectionDocumentSchema])
async def list_collection_documents(
    collection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all documents in a collection"""
    # Check collection exists and user has access
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    if current_user.role.value != "admin":
        if not collection.is_public and collection.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="Access denied")
    
    documents = db.query(CollectionDocument).filter(
        CollectionDocument.collection_id == collection_id
    ).all()
    
    return documents

@router.get("/{collection_id}/documents/{document_id}", response_model=CollectionDocumentSchema)
async def get_collection_document(
    collection_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get document details with AI insights"""
    document = db.query(CollectionDocument).filter(
        CollectionDocument.id == document_id,
        CollectionDocument.collection_id == collection_id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check collection access
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if current_user.role.value != "admin":
        if not collection.is_public and collection.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="Access denied")
    
    return document

@router.get("/{collection_id}/documents/{document_id}/download")
async def download_collection_document(
    collection_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Download document from collection"""
    from fastapi.responses import FileResponse
    
    document = db.query(CollectionDocument).filter(
        CollectionDocument.id == document_id,
        CollectionDocument.collection_id == collection_id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check collection access
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    if current_user.role.value == "viewer":
        # Viewers can only download from public collections
        if not collection.is_public:
            raise HTTPException(status_code=403, detail="You don't have permission to download from private collections")
    elif current_user.role.value != "admin":
        # Contributors can download from their company collections
        if not collection.is_public and collection.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="Access denied")
    
    # Return file
    if os.path.exists(document.file_path):
        return FileResponse(
            document.file_path,
            filename=document.filename,
            media_type='application/octet-stream'
        )
    else:
        raise HTTPException(status_code=404, detail="File not found on disk")

@router.delete("/{collection_id}/documents/{document_id}")
async def delete_collection_document(
    collection_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete document from collection (Owner or Admin only)"""
    document = db.query(CollectionDocument).filter(
        CollectionDocument.id == document_id,
        CollectionDocument.collection_id == collection_id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check collection access
    collection = db.query(DocumentCollection).filter(DocumentCollection.id == collection_id).first()
    
    # Only document uploader, collection creator, or admin can delete
    if current_user.role.value != "admin":
        if document.uploaded_by != current_user.id and collection.creator_id != current_user.id:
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
