from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user, get_current_active_admin
from app.models.models import Domain, Technology, Methodology, Category, TechStack, User
from app.schemas import schemas

router = APIRouter(prefix="/taxonomy", tags=["taxonomy"])

# Domains
@router.get("/domains", response_model=List[schemas.TaxonomyItem])
async def list_domains(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all domains"""
    return db.query(Domain).all()

@router.post("/domains", response_model=schemas.TaxonomyItem)
async def create_domain(
    data: schemas.TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Create new domain (Admin only)"""
    if db.query(Domain).filter(Domain.name == data.name).first():
        raise HTTPException(status_code=400, detail="Domain already exists")
    
    item = Domain(**data.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/domains/{domain_id}")
async def delete_domain(
    domain_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Delete domain (Admin only)"""
    item = db.query(Domain).filter(Domain.id == domain_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Domain not found")
    db.delete(item)
    db.commit()
    return {"message": "Domain deleted successfully"}

# Technologies
@router.get("/technologies", response_model=List[schemas.TaxonomyItem])
async def list_technologies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all technologies"""
    return db.query(Technology).all()

@router.post("/technologies", response_model=schemas.TaxonomyItem)
async def create_technology(
    data: schemas.TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Create new technology (Admin only)"""
    if db.query(Technology).filter(Technology.name == data.name).first():
        raise HTTPException(status_code=400, detail="Technology already exists")
    
    item = Technology(**data.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/technologies/{tech_id}")
async def delete_technology(
    tech_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Delete technology (Admin only)"""
    item = db.query(Technology).filter(Technology.id == tech_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Technology not found")
    db.delete(item)
    db.commit()
    return {"message": "Technology deleted successfully"}

# Methodologies
@router.get("/methodologies", response_model=List[schemas.TaxonomyItem])
async def list_methodologies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all methodologies"""
    return db.query(Methodology).all()

@router.post("/methodologies", response_model=schemas.TaxonomyItem)
async def create_methodology(
    data: schemas.TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Create new methodology (Admin only)"""
    if db.query(Methodology).filter(Methodology.name == data.name).first():
        raise HTTPException(status_code=400, detail="Methodology already exists")
    
    item = Methodology(**data.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/methodologies/{method_id}")
async def delete_methodology(
    method_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Delete methodology (Admin only)"""
    item = db.query(Methodology).filter(Methodology.id == method_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Methodology not found")
    db.delete(item)
    db.commit()
    return {"message": "Methodology deleted successfully"}

# Categories
@router.get("/categories", response_model=List[schemas.TaxonomyItem])
async def list_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all categories"""
    return db.query(Category).all()

@router.post("/categories", response_model=schemas.TaxonomyItem)
async def create_category(
    data: schemas.TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Create new category (Admin only)"""
    if db.query(Category).filter(Category.name == data.name).first():
        raise HTTPException(status_code=400, detail="Category already exists")
    
    item = Category(**data.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/categories/{category_id}")
async def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Delete category (Admin only)"""
    item = db.query(Category).filter(Category.id == category_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(item)
    db.commit()
    return {"message": "Category deleted successfully"}

# Tech Stacks
@router.get("/tech-stacks", response_model=List[schemas.TaxonomyItem])
async def list_tech_stacks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all tech stacks"""
    return db.query(TechStack).all()

@router.post("/tech-stacks", response_model=schemas.TaxonomyItem)
async def create_tech_stack(
    data: schemas.TaxonomyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Create new tech stack (Admin only)"""
    if db.query(TechStack).filter(TechStack.name == data.name).first():
        raise HTTPException(status_code=400, detail="Tech stack already exists")
    
    item = TechStack(**data.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/tech-stacks/{stack_id}")
async def delete_tech_stack(
    stack_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """Delete tech stack (Admin only)"""
    item = db.query(TechStack).filter(TechStack.id == stack_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Tech stack not found")
    db.delete(item)
    db.commit()
    return {"message": "Tech stack deleted successfully"}

