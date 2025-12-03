from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    CONTRIBUTOR = "contributor"
    VIEWER = "viewer"

# Company Schemas
class CompanyBase(BaseModel):
    name: str
    description: Optional[str] = None

class CompanyCreate(CompanyBase):
    pass

class Company(CompanyBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    full_name: Optional[str] = None
    contact_no: Optional[str] = None
    role: UserRole
    company_id: Optional[int] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    full_name: Optional[str] = None
    contact_no: Optional[str] = None
    role: Optional[UserRole] = None
    company_id: Optional[int] = None
    is_active: Optional[bool] = None

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    company: Optional[Company] = None
    
    class Config:
        from_attributes = True

class UserWithCompany(User):
    company: Optional[Company] = None
    
    class Config:
        from_attributes = True

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class LoginRequest(BaseModel):
    username: str
    password: str

# Taxonomy Schemas
class TaxonomyBase(BaseModel):
    name: str
    description: Optional[str] = None

class TaxonomyCreate(TaxonomyBase):
    pass

class TaxonomyItem(TaxonomyBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Project Schemas
class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    git_url: str
    git_provider: Optional[str] = None
    is_private: bool = False
    is_public: bool = False
    technology_id: Optional[int] = None
    methodology_id: Optional[int] = None

class ProjectCreate(ProjectBase):
    domain_ids: List[int] = []
    category_ids: List[int] = []
    tech_stack_ids: List[int] = []
    git_token: Optional[str] = None
    # Custom taxonomy for "Other" option
    custom_technology: Optional[str] = None
    custom_methodology: Optional[str] = None
    custom_domains: List[str] = []
    custom_categories: List[str] = []
    custom_tech_stacks: List[str] = []

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None
    technology_id: Optional[int] = None
    methodology_id: Optional[int] = None
    domain_ids: Optional[List[int]] = None
    category_ids: Optional[List[int]] = None
    tech_stack_ids: Optional[List[int]] = None
    # Custom taxonomy for "Other" option
    custom_technology: Optional[str] = None
    custom_methodology: Optional[str] = None
    custom_domains: Optional[List[str]] = None
    custom_categories: Optional[List[str]] = None
    custom_tech_stacks: Optional[List[str]] = None

class Project(ProjectBase):
    id: int
    company_id: int
    creator_id: int
    ai_summary: Optional[str] = None
    git_metadata: Optional[str] = None  # JSONB stored as string
    created_at: datetime
    updated_at: datetime
    last_analyzed: Optional[datetime] = None
    domains: List[TaxonomyItem] = []
    categories: List[TaxonomyItem] = []
    tech_stacks: List[TaxonomyItem] = []
    technology: Optional[TaxonomyItem] = None
    methodology: Optional[TaxonomyItem] = None
    
    class Config:
        from_attributes = True

class ProjectWithDetails(Project):
    company: Company
    creator: User
    document_count: int = 0
    
    class Config:
        from_attributes = True

# Document Schemas
class DocumentBase(BaseModel):
    filename: str
    file_type: Optional[str] = None

class UploadedDocument(DocumentBase):
    id: int
    project_id: int
    file_size: Optional[int] = None
    ai_summary: Optional[str] = None
    uploaded_by: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Search Schemas
class SearchFilters(BaseModel):
    query: Optional[str] = None
    company_id: Optional[int] = None
    domain_ids: Optional[List[int]] = None
    technology_id: Optional[int] = None
    methodology_id: Optional[int] = None
    category_ids: Optional[List[int]] = None
    tech_stack_ids: Optional[List[int]] = None
    creator_id: Optional[int] = None
    is_public: Optional[bool] = None
    # New filters for git metadata
    api_framework: Optional[str] = None  # Filter by API framework (FastAPI, Flask, Express, etc.)
    has_microservices: Optional[bool] = None  # Filter projects with microservices
    has_tests: Optional[bool] = None  # Filter projects with tests
    has_docs: Optional[bool] = None  # Filter projects with documentation
    has_license: Optional[bool] = None  # Filter projects with license

class SearchResult(BaseModel):
    project: Project
    similarity_score: float
    matched_documents: List[UploadedDocument] = []

