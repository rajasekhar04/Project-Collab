from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
from app.models.models import Project, UploadedDocument, User, Company
from app.models.document_collections import DocumentCollection, CollectionDocument
from app.schemas.schemas import SearchFilters
from typing import List, Dict, Optional
from app.services.ai_service import ai_service

class SearchService:
    @staticmethod
    async def search_all(
        db: Session,
        query_text: Optional[str],
        current_user: User,
        limit: int = 50
    ) -> Dict:
        """Universal search across projects and document collections"""
        results = {
            'projects': [],
            'collections': [],
            'documents': []
        }
        
        # Search projects
        projects = await SearchService.search_projects(db, SearchFilters(query=query_text), current_user, limit)
        results['projects'] = projects
        
        # Search document collections
        collections = await SearchService.search_collections(db, query_text, current_user, limit)
        results['collections'] = collections
        
        # Search collection documents
        documents = await SearchService.search_collection_documents(db, query_text, current_user, limit)
        results['documents'] = documents
        
        return results
    
    @staticmethod
    async def search_collections(
        db: Session,
        query_text: Optional[str],
        current_user: User,
        limit: int = 50
    ) -> List[Dict]:
        """Search document collections"""
        query = db.query(DocumentCollection)
        
        # Apply role-based access control
        if current_user.role.value != "admin":
            query = query.filter(
                or_(
                    DocumentCollection.is_public == True,
                    DocumentCollection.company_id == current_user.company_id
                )
            )
        
        # Text search if query provided
        if query_text:
            search_term = f"%{query_text}%"
            query = query.filter(
                or_(
                    DocumentCollection.name.ilike(search_term),
                    DocumentCollection.description.ilike(search_term)
                )
            )
        
        query = query.order_by(DocumentCollection.created_at.desc())
        collections = query.limit(limit).all()
        
        return [{'collection': c, 'type': 'collection'} for c in collections]
    
    @staticmethod
    async def search_collection_documents(
        db: Session,
        query_text: Optional[str],
        current_user: User,
        limit: int = 50
    ) -> List[Dict]:
        """Search documents in collections"""
        # Get accessible collections
        collection_query = db.query(DocumentCollection.id)
        if current_user.role.value != "admin":
            collection_query = collection_query.filter(
                or_(
                    DocumentCollection.is_public == True,
                    DocumentCollection.company_id == current_user.company_id
                )
            )
        accessible_collections = [c.id for c in collection_query.all()]
        
        # Search documents
        query = db.query(CollectionDocument).filter(
            CollectionDocument.collection_id.in_(accessible_collections)
        )
        
        # Semantic search if query provided
        if query_text:
            query_embedding = await ai_service.semantic_search_query(query_text)
            
            if query_embedding:
                query = query.filter(CollectionDocument.embedding.isnot(None))
                query = query.order_by(
                    CollectionDocument.embedding.cosine_distance(query_embedding)
                )
            else:
                # Fallback to text search
                search_term = f"%{query_text}%"
                query = query.filter(
                    or_(
                        CollectionDocument.filename.ilike(search_term),
                        CollectionDocument.extracted_text.ilike(search_term),
                        CollectionDocument.ai_summary.ilike(search_term)
                    )
                )
        else:
            query = query.order_by(CollectionDocument.created_at.desc())
        
        documents = query.limit(limit).all()
        
        return [{'document': d, 'type': 'document'} for d in documents]
    
    @staticmethod
    async def search_projects(
        db: Session,
        filters: SearchFilters,
        current_user: User,
        limit: int = 50
    ) -> List[Dict]:
        """Semantic search with filters"""
        query = db.query(Project)
        
        # Apply role-based access control
        if current_user.role.value != "admin":
            # Non-admins can only see public projects or their company's projects
            query = query.filter(
                or_(
                    Project.is_public == True,
                    Project.company_id == current_user.company_id
                )
            )
        
        # Apply filters
        if filters.company_id is not None:
            query = query.filter(Project.company_id == filters.company_id)
        
        if filters.technology_id is not None:
            query = query.filter(Project.technology_id == filters.technology_id)
        
        if filters.methodology_id is not None:
            query = query.filter(Project.methodology_id == filters.methodology_id)
        
        if filters.creator_id is not None:
            query = query.filter(Project.creator_id == filters.creator_id)
        
        if filters.is_public is not None:
            query = query.filter(Project.is_public == filters.is_public)
        
        # Filter by domains (many-to-many)
        if filters.domain_ids and len(filters.domain_ids) > 0:
            query = query.filter(
                Project.domains.any(
                    func.coalesce(Project.id, 0).in_(
                        db.query(Project.id)
                        .join(Project.domains)
                        .filter(func.coalesce(Project.id, 0) == Project.id)
                    )
                )
            )
        
        # Filter by categories
        if filters.category_ids and len(filters.category_ids) > 0:
            query = query.filter(
                Project.categories.any(
                    func.coalesce(Project.id, 0).in_(
                        db.query(Project.id)
                        .join(Project.categories)
                        .filter(func.coalesce(Project.id, 0) == Project.id)
                    )
                )
            )
        
        # Filter by tech stacks
        if filters.tech_stack_ids and len(filters.tech_stack_ids) > 0:
            query = query.filter(
                Project.tech_stacks.any(
                    func.coalesce(Project.id, 0).in_(
                        db.query(Project.id)
                        .join(Project.tech_stacks)
                        .filter(func.coalesce(Project.id, 0) == Project.id)
                    )
                )
            )
        
        # Filter by API framework (from git_metadata JSON)
        if filters.api_framework:
            # Use text matching in JSONB for simplicity
            query = query.filter(
                func.cast(Project.git_metadata, db.Text).contains(filters.api_framework)
            )
        
        # Filter by microservices presence
        if filters.has_microservices is not None:
            if filters.has_microservices:
                query = query.filter(
                    func.cast(Project.git_metadata, db.Text).contains('"detected": true')
                )
        
        # Filter by tests presence
        if filters.has_tests is not None:
            search_val = '"has_tests": true' if filters.has_tests else '"has_tests": false'
            query = query.filter(
                func.cast(Project.git_metadata, db.Text).contains(search_val)
            )
        
        # Filter by documentation presence
        if filters.has_docs is not None:
            search_val = '"has_docs": true' if filters.has_docs else '"has_docs": false'
            query = query.filter(
                func.cast(Project.git_metadata, db.Text).contains(search_val)
            )
        
        # Filter by license presence
        if filters.has_license is not None:
            search_val = '"has_license": true' if filters.has_license else '"has_license": false'
            query = query.filter(
                func.cast(Project.git_metadata, db.Text).contains(search_val)
            )
        
        # Semantic search if query provided
        if filters.query:
            query_embedding = await ai_service.semantic_search_query(filters.query)
            
            if query_embedding:
                # Use pgvector similarity search
                query = query.filter(Project.embedding.isnot(None))
                query = query.order_by(
                    Project.embedding.cosine_distance(query_embedding)
                )
            else:
                # Fallback to text search
                search_term = f"%{filters.query}%"
                query = query.filter(
                    or_(
                        Project.name.ilike(search_term),
                        Project.description.ilike(search_term),
                        Project.ai_summary.ilike(search_term)
                    )
                )
        else:
            # Default order by created date
            query = query.order_by(Project.created_at.desc())
        
        projects = query.limit(limit).all()
        
        # Build results with similarity scores and matched documents
        results = []
        for project in projects:
            # Find matching documents if semantic search
            matched_docs = []
            if filters.query and query_embedding:
                docs = db.query(UploadedDocument).filter(
                    UploadedDocument.project_id == project.id,
                    UploadedDocument.embedding.isnot(None)
                ).order_by(
                    UploadedDocument.embedding.cosine_distance(query_embedding)
                ).limit(3).all()
                matched_docs = docs
            
            results.append({
                'project': project,
                'similarity_score': 0.85,  # Placeholder - actual score from pgvector
                'matched_documents': matched_docs
            })
        
        return results
    
    @staticmethod
    def search_documents(
        db: Session,
        project_id: int,
        query: str,
        limit: int = 10
    ) -> List[UploadedDocument]:
        """Search documents within a project"""
        search_term = f"%{query}%"
        documents = db.query(UploadedDocument).filter(
            UploadedDocument.project_id == project_id,
            or_(
                UploadedDocument.filename.ilike(search_term),
                UploadedDocument.extracted_text.ilike(search_term),
                UploadedDocument.ai_summary.ilike(search_term)
            )
        ).limit(limit).all()
        
        return documents

