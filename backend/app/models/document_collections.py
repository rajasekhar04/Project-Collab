from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean, Table
from sqlalchemy.orm import relationship
from datetime import datetime
from pgvector.sqlalchemy import Vector

# Import Base from models to ensure same metadata
from app.models.models import Base

# Association tables for taxonomy
collection_domains = Table('collection_domains', Base.metadata,
    Column('collection_id', Integer, ForeignKey('document_collections.id')),
    Column('domain_id', Integer, ForeignKey('domains.id'))
)

collection_categories = Table('collection_categories', Base.metadata,
    Column('collection_id', Integer, ForeignKey('document_collections.id')),
    Column('category_id', Integer, ForeignKey('categories.id'))
)

collection_tech_stacks = Table('collection_tech_stacks', Base.metadata,
    Column('collection_id', Integer, ForeignKey('document_collections.id')),
    Column('tech_stack_id', Integer, ForeignKey('tech_stacks.id'))
)

class DocumentCollection(Base):
    __tablename__ = "document_collections"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    technology_id = Column(Integer, ForeignKey("technologies.id"), nullable=True)
    methodology_id = Column(Integer, ForeignKey("methodologies.id"), nullable=True)
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    company = relationship("Company")
    creator = relationship("User")
    technology = relationship("Technology")
    methodology = relationship("Methodology")
    domains = relationship("Domain", secondary=collection_domains)
    categories = relationship("Category", secondary=collection_categories)
    tech_stacks = relationship("TechStack", secondary=collection_tech_stacks)
    documents = relationship("CollectionDocument", back_populates="collection")

class CollectionDocument(Base):
    __tablename__ = "collection_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    collection_id = Column(Integer, ForeignKey("document_collections.id"), nullable=False)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String)
    file_size = Column(Integer)
    extracted_text = Column(Text)
    ai_summary = Column(Text)
    ai_insights = Column(Text)  # Formatted insights with bullets, etc.
    embedding = Column(Vector(384))  # For semantic search
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    collection = relationship("DocumentCollection", back_populates="documents")
    uploader = relationship("User")

