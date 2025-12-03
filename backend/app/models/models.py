from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean, Table, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base
from pgvector.sqlalchemy import Vector
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    CONTRIBUTOR = "contributor"
    VIEWER = "viewer"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    first_name = Column(String)
    last_name = Column(String)
    full_name = Column(String)  # Kept for backward compatibility
    contact_no = Column(String)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.VIEWER)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    company = relationship("Company", back_populates="users")
    projects = relationship("Project", back_populates="creator")

class Company(Base):
    __tablename__ = "companies"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    users = relationship("User", back_populates="company")
    projects = relationship("Project", back_populates="company")

class Domain(Base):
    __tablename__ = "domains"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class Technology(Base):
    __tablename__ = "technologies"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class Methodology(Base):
    __tablename__ = "methodologies"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class Category(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class TechStack(Base):
    __tablename__ = "tech_stacks"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

# Association tables for many-to-many relationships
project_domains = Table('project_domains', Base.metadata,
    Column('project_id', Integer, ForeignKey('projects.id')),
    Column('domain_id', Integer, ForeignKey('domains.id'))
)

project_categories = Table('project_categories', Base.metadata,
    Column('project_id', Integer, ForeignKey('projects.id')),
    Column('category_id', Integer, ForeignKey('categories.id'))
)

project_tech_stacks = Table('project_tech_stacks', Base.metadata,
    Column('project_id', Integer, ForeignKey('projects.id')),
    Column('tech_stack_id', Integer, ForeignKey('tech_stacks.id'))
)

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    description = Column(Text)
    git_url = Column(String, nullable=False)
    git_provider = Column(String)  # github, gitlab, bitbucket, generic
    is_private = Column(Boolean, default=False)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    technology_id = Column(Integer, ForeignKey("technologies.id"), nullable=True)
    methodology_id = Column(Integer, ForeignKey("methodologies.id"), nullable=True)
    is_public = Column(Boolean, default=False)
    ai_summary = Column(Text)
    embedding = Column(Vector(384))  # Sentence transformer dimension
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_analyzed = Column(DateTime)
    git_metadata = Column(Text, nullable=True)  # JSON string with detailed Git metadata
    
    company = relationship("Company", back_populates="projects")
    creator = relationship("User", back_populates="projects")
    technology = relationship("Technology")
    methodology = relationship("Methodology")
    domains = relationship("Domain", secondary=project_domains)
    categories = relationship("Category", secondary=project_categories)
    tech_stacks = relationship("TechStack", secondary=project_tech_stacks)
    git_integration = relationship("GitIntegration", back_populates="project", uselist=False)
    documents = relationship("UploadedDocument", back_populates="project")

class GitIntegration(Base):
    __tablename__ = "git_integrations"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), unique=True, nullable=False)
    auth_type = Column(String)  # pat, ssh
    encrypted_token = Column(Text)  # encrypted PAT or SSH key
    webhook_secret = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("Project", back_populates="git_integration")

class UploadedDocument(Base):
    __tablename__ = "uploaded_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String)
    file_size = Column(Integer)
    extracted_text = Column(Text)
    ai_summary = Column(Text)
    embedding = Column(Vector(384))
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("Project", back_populates="documents")
    uploader = relationship("User")

