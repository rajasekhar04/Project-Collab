from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class TaxonomyItem(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Document Collection Schemas
class DocumentCollectionBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_public: bool = False
    technology_id: Optional[int] = None
    methodology_id: Optional[int] = None

class DocumentCollectionCreate(DocumentCollectionBase):
    domain_ids: List[int] = []
    category_ids: List[int] = []
    tech_stack_ids: List[int] = []
    # Custom taxonomy for "Other" option
    custom_technology: Optional[str] = None
    custom_methodology: Optional[str] = None
    custom_domains: List[str] = []

class DocumentCollectionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None

class CollectionDocumentBase(BaseModel):
    filename: str
    file_type: Optional[str] = None

class CollectionDocument(CollectionDocumentBase):
    id: int
    collection_id: int
    file_size: Optional[int] = None
    ai_summary: Optional[str] = None
    ai_insights: Optional[str] = None
    uploaded_by: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class DocumentCollection(DocumentCollectionBase):
    id: int
    company_id: int
    creator_id: int
    created_at: datetime
    updated_at: datetime
    domains: List[TaxonomyItem] = []
    categories: List[TaxonomyItem] = []
    tech_stacks: List[TaxonomyItem] = []
    technology: Optional[TaxonomyItem] = None
    methodology: Optional[TaxonomyItem] = None
    
    class Config:
        from_attributes = True

class DocumentCollectionWithDetails(DocumentCollection):
    document_count: int = 0
    documents: List[CollectionDocument] = []
    
    class Config:
        from_attributes = True

