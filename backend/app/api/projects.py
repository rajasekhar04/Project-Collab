from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import os
import shutil
import zipfile
from app.core.database import get_db
from app.core.auth import get_current_user, get_current_contributor_or_admin, check_project_access, check_download_permission
from app.models.models import Project, User, GitIntegration, Domain, Category, TechStack
from app.schemas import schemas
from app.services.git_service import GitService
from app.services.ai_service import ai_service
from app.core.config import settings

router = APIRouter(prefix="/projects", tags=["projects"])

async def analyze_project_background(project_id: int, git_url: str, token: str = None):
    """Background task to analyze project"""
    from app.core.database import SessionLocal
    import json
    
    db = SessionLocal()
    try:
        # Clone and analyze git repository
        git_service = GitService()
        analysis = git_service.clone_and_analyze(git_url, token, f"{settings.TEMP_GIT_PATH}/{project_id}")
        
        if analysis.get('success'):
            # Update project with Git analysis results first (even if AI fails)
            project = db.query(Project).filter(Project.id == project_id).first()
            if project:
                # Store git metadata as JSON with enhanced analysis
                readme_content = analysis.get('readme_content')
                print(f"📄 README content from analysis: {bool(readme_content)}, length: {len(readme_content) if readme_content else 0}")
                
                project.git_metadata = json.dumps({
                    'branches': analysis.get('branches', []),
                    'default_branch': analysis.get('default_branch'),
                    'commit_count': analysis.get('commit_count', 0),
                    'last_commit_author': analysis.get('last_commit_author'),
                    'last_commit_date': analysis.get('last_commit_date'),
                    'last_commit_message': analysis.get('last_commit_message'),
                    'contributors': analysis.get('contributors', []),
                    'contributor_count': analysis.get('contributor_count', 0),
                    'file_count': analysis.get('file_count', 0),
                    'languages': analysis.get('languages', {}),
                    'has_license': analysis.get('has_license', False),
                    'has_tests': analysis.get('has_tests', False),
                    'has_docs': analysis.get('has_docs', False),
                    'readme_content': readme_content,  # Added README content
                    # Enhanced analysis
                    'folder_structure': analysis.get('folder_structure', {}),
                    'apis': analysis.get('apis', {}),
                    'microservices': analysis.get('microservices', {}),
                    'config_files': analysis.get('config_files', {})
                })
                print(f"📊 Git metadata JSON includes readme: {'readme_content' in project.git_metadata}")
                project.last_analyzed = datetime.utcnow()
                db.flush()  # Flush changes
                db.commit()  # Explicit commit
                db.refresh(project)  # Refresh to ensure data is persisted
                print(f"✅ Git metadata saved and committed for project {project_id}")
            
            # Try to generate AI insights (non-blocking)
            try:
                ai_analysis = await ai_service.analyze_project(analysis)
                if project and ai_analysis.get('summary'):
                    project.ai_summary = ai_analysis.get('summary')
                    if ai_analysis.get('embedding'):
                        project.embedding = ai_analysis.get('embedding')
                    db.flush()
                    db.commit()
                    db.refresh(project)
                    print(f"✅ AI analysis saved and committed for project {project_id}")
            except Exception as e:
                print(f"⚠️  AI analysis failed for project {project_id}: {str(e)}")
                print("   Git metadata was still saved successfully")
                # Don't rollback - we want to keep the git_metadata
        
    except Exception as e:
        print(f"❌ Error analyzing project {project_id}: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

@router.get("/", response_model=List[schemas.Project])
async def list_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
):
    """List projects based on user role and permissions"""
    query = db.query(Project)
    
    # Apply role-based filtering
    if current_user.role.value != "admin":
        from sqlalchemy import or_
        query = query.filter(
            or_(
                Project.is_public == True,
                Project.company_id == current_user.company_id
            )
        )
    
    projects = query.offset(skip).limit(limit).all()
    return projects

@router.get("/{project_id}", response_model=schemas.ProjectWithDetails)
async def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get project details"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check access
    if not check_project_access(current_user, project):
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Add document count
    project_dict = schemas.Project.from_orm(project).dict()
    project_dict['document_count'] = len(project.documents)
    project_dict['company'] = project.company
    project_dict['creator'] = project.creator
    
    return project_dict

@router.post("/", response_model=schemas.Project)
async def create_project(
    project_data: schemas.ProjectCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_contributor_or_admin)
):
    """Create new project (Contributors and Admins only)"""
    # Validate Git URL
    git_service = GitService()
    is_valid, provider = git_service.validate_git_url(project_data.git_url)
    
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid Git URL")
    
    # Test repository access
    can_access, message = git_service.test_repository_access(
        project_data.git_url,
        project_data.git_token
    )
    
    if not can_access:
        raise HTTPException(status_code=400, detail=f"Cannot access repository: {message}")
    
    # Handle custom technology (create if "Other" selected)
    technology_id = project_data.technology_id
    if project_data.custom_technology and project_data.custom_technology.strip():
        # Check if it already exists
        existing_tech = db.query(Technology).filter(Technology.name == project_data.custom_technology).first()
        if existing_tech:
            technology_id = existing_tech.id
        else:
            # Create new technology
            new_tech = Technology(name=project_data.custom_technology, description=f"Added by {current_user.username}")
            db.add(new_tech)
            db.flush()
            technology_id = new_tech.id
    
    # Handle custom methodology
    methodology_id = project_data.methodology_id
    if project_data.custom_methodology and project_data.custom_methodology.strip():
        existing_method = db.query(Methodology).filter(Methodology.name == project_data.custom_methodology).first()
        if existing_method:
            methodology_id = existing_method.id
        else:
            new_method = Methodology(name=project_data.custom_methodology, description=f"Added by {current_user.username}")
            db.add(new_method)
            db.flush()
            methodology_id = new_method.id
    
    # Create project
    project = Project(
        name=project_data.name,
        description=project_data.description,
        git_url=project_data.git_url,
        git_provider=provider,
        is_private=project_data.is_private,
        is_public=project_data.is_public,
        company_id=current_user.company_id,
        creator_id=current_user.id,
        technology_id=technology_id,
        methodology_id=methodology_id
    )
    
    db.add(project)
    db.flush()
    
    # Handle custom domains
    domain_ids = list(project_data.domain_ids) if project_data.domain_ids else []
    if project_data.custom_domains:
        for custom_domain in project_data.custom_domains:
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
        project.domains = domains
    
    # Handle custom categories
    category_ids = list(project_data.category_ids) if project_data.category_ids else []
    if project_data.custom_categories:
        for custom_category in project_data.custom_categories:
            if custom_category and custom_category.strip():
                existing_cat = db.query(Category).filter(Category.name == custom_category).first()
                if existing_cat:
                    category_ids.append(existing_cat.id)
                else:
                    new_cat = Category(name=custom_category, description=f"Added by {current_user.username}")
                    db.add(new_cat)
                    db.flush()
                    category_ids.append(new_cat.id)
    
    # Add categories
    if category_ids:
        categories = db.query(Category).filter(Category.id.in_(category_ids)).all()
        project.categories = categories
    
    # Handle custom tech stacks
    tech_stack_ids = list(project_data.tech_stack_ids) if project_data.tech_stack_ids else []
    if project_data.custom_tech_stacks:
        for custom_stack in project_data.custom_tech_stacks:
            if custom_stack and custom_stack.strip():
                existing_stack = db.query(TechStack).filter(TechStack.name == custom_stack).first()
                if existing_stack:
                    tech_stack_ids.append(existing_stack.id)
                else:
                    new_stack = TechStack(name=custom_stack, description=f"Added by {current_user.username}")
                    db.add(new_stack)
                    db.flush()
                    tech_stack_ids.append(new_stack.id)
    
    # Add tech stacks
    if tech_stack_ids:
        tech_stacks = db.query(TechStack).filter(TechStack.id.in_(tech_stack_ids)).all()
        project.tech_stacks = tech_stacks
    
    # Store Git integration if token provided
    if project_data.git_token:
        git_integration = GitIntegration(
            project_id=project.id,
            auth_type="pat",
            encrypted_token=project_data.git_token  # In production, encrypt this
        )
        db.add(git_integration)
    
    db.commit()
    db.refresh(project)
    
    # Start background analysis
    background_tasks.add_task(
        analyze_project_background,
        project.id,
        project_data.git_url,
        project_data.git_token
    )
    
    return project

@router.put("/{project_id}", response_model=schemas.Project)
async def update_project(
    project_id: int,
    project_data: schemas.ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update project (Creator or Admin only)"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check if user can edit
    if not check_project_access(current_user, project, require_owner=True):
        raise HTTPException(status_code=403, detail="You don't have permission to edit this project")
    
    # Update fields
    if project_data.name is not None:
        project.name = project_data.name
    if project_data.description is not None:
        project.description = project_data.description
    if project_data.is_public is not None:
        project.is_public = project_data.is_public
    if project_data.technology_id is not None:
        project.technology_id = project_data.technology_id
    if project_data.methodology_id is not None:
        project.methodology_id = project_data.methodology_id
    
    # Update domains
    if project_data.domain_ids is not None:
        domains = db.query(Domain).filter(Domain.id.in_(project_data.domain_ids)).all()
        project.domains = domains
    
    # Update categories
    if project_data.category_ids is not None:
        categories = db.query(Category).filter(Category.id.in_(project_data.category_ids)).all()
        project.categories = categories
    
    # Update tech stacks
    if project_data.tech_stack_ids is not None:
        tech_stacks = db.query(TechStack).filter(TechStack.id.in_(project_data.tech_stack_ids)).all()
        project.tech_stacks = tech_stacks
    
    project.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(project)
    
    return project

@router.delete("/{project_id}")
async def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete project (Creator or Admin only)"""
    from app.models.models import GitIntegration, UploadedDocument
    
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check if user can delete
    if not check_project_access(current_user, project, require_owner=True):
        raise HTTPException(status_code=403, detail="You don't have permission to delete this project")
    
    # Delete associated git integration and documents first
    db.query(GitIntegration).filter(GitIntegration.project_id == project_id).delete()
    db.query(UploadedDocument).filter(UploadedDocument.project_id == project_id).delete()
    
    # Delete the project
    db.delete(project)
    db.commit()
    
    return {"message": "Project deleted successfully"}

@router.post("/{project_id}/reanalyze")
async def reanalyze_project(
    project_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_contributor_or_admin)
):
    """Trigger project re-analysis"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check access
    if not check_project_access(current_user, project, require_owner=True):
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get token if available
    token = None
    if project.git_integration:
        token = project.git_integration.encrypted_token
    
    # Start background analysis
    background_tasks.add_task(
        analyze_project_background,
        project.id,
        project.git_url,
        token
    )
    
    return {"message": "Project analysis started"}

@router.get("/{project_id}/download")
async def download_project_code(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Download project code as ZIP file (Contributors and Admins only)"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check download permission
    if not check_download_permission(current_user, project):
        raise HTTPException(status_code=403, detail="You don't have permission to download this project")
    
    # Clone repository if not already cloned
    git_service = GitService()
    repo_path = f"{settings.TEMP_GIT_PATH}/{project_id}"
    
    token = None
    if project.git_integration:
        token = project.git_integration.encrypted_token
    
    # Always re-clone to ensure fresh code (remove old if exists)
    if os.path.exists(repo_path):
        try:
            shutil.rmtree(repo_path)
        except Exception as e:
            print(f"Warning: Could not remove old repo: {e}")
    
    # Create parent directory if it doesn't exist
    os.makedirs(os.path.dirname(repo_path), exist_ok=True)
    
    # Clone repository using the download-specific method
    print(f"Cloning repository from {project.git_url} to {repo_path}")
    clone_result = git_service.clone_for_download(project.git_url, repo_path, token)
    
    if not clone_result.get('success'):
        error_msg = clone_result.get('error', 'Unknown error')
        raise HTTPException(status_code=500, detail=f"Failed to clone repository: {error_msg}")
    
    # Verify repo has files
    if not os.path.exists(repo_path):
        raise HTTPException(status_code=500, detail="Repository directory not found after clone")
    
    files_in_repo = []
    for root, dirs, files in os.walk(repo_path):
        if '.git' not in root:
            files_in_repo.extend(files)
    
    if len(files_in_repo) == 0:
        raise HTTPException(status_code=500, detail="Repository appears to be empty")
    
    # Create ZIP file
    zip_path = f"{settings.TEMP_GIT_PATH}/project_{project_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.zip"
    
    try:
        file_count = 0
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, dirs, files in os.walk(repo_path):
                # Remove .git from dirs to prevent descending into it
                if '.git' in dirs:
                    dirs.remove('.git')
                
                for file in files:
                    if file == '.git':
                        continue
                    
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, repo_path)
                    
                    try:
                        zipf.write(file_path, arcname)
                        file_count += 1
                    except Exception as e:
                        print(f"Warning: Could not add file {file_path}: {e}")
        
        print(f"Created ZIP with {file_count} files")
        
        if file_count == 0:
            if os.path.exists(zip_path):
                os.remove(zip_path)
            raise HTTPException(status_code=500, detail="No files found in repository")
        
        # Check ZIP file size
        zip_size = os.path.getsize(zip_path)
        print(f"ZIP file size: {zip_size} bytes")
        
        if zip_size < 100:  # Less than 100 bytes is suspicious
            if os.path.exists(zip_path):
                os.remove(zip_path)
            raise HTTPException(status_code=500, detail="ZIP file appears to be empty")
        
        return FileResponse(
            zip_path,
            filename=f"{project.name.replace(' ', '_')}_code.zip",
            media_type='application/zip'
        )
        
    except HTTPException:
        raise
    except Exception as e:
        if os.path.exists(zip_path):
            os.remove(zip_path)
        raise HTTPException(status_code=500, detail=f"Failed to create ZIP file: {str(e)}")

