#!/usr/bin/env python3
"""
Insert test Git metadata to verify UI is working
Run this while backend server is running
"""

import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from app.core.database import SessionLocal
from app.models.models import Project
import json

def insert_test_metadata(project_id=7):
    """Insert test metadata for a project"""
    
    test_metadata = {
        'branches': ['main', 'develop', 'feature/api'],
        'default_branch': 'main',
        'commit_count': 150,
        'last_commit_author': 'John Doe',
        'last_commit_date': '2025-11-27T10:30:00',
        'last_commit_message': 'Updated API endpoints and added tests',
        'contributors': ['John Doe', 'Jane Smith', 'Bob Johnson'],
        'contributor_count': 3,
        'file_count': 45,
        'languages': {'.py': 20, '.js': 15, '.ts': 5, '.md': 3, '.json': 2},
        'has_license': True,
        'has_tests': True,
        'has_docs': True,
        'folder_structure': {
            'src': {'type': 'folder', 'children': {
                'api': {'type': 'folder', 'children': {
                    'routes.py': {'type': 'file'},
                    'models.py': {'type': 'file'},
                    'schemas.py': {'type': 'file'}
                }},
                'services': {'type': 'folder', 'children': {
                    'auth.service.js': {'type': 'file'},
                    'user.service.js': {'type': 'file'}
                }},
                'utils': {'type': 'folder'},
                'middleware': {'type': 'folder'}
            }},
            'tests': {'type': 'folder', 'children': {
                'test_api.py': {'type': 'file'},
                'test_auth.py': {'type': 'file'}
            }},
            'docs': {'type': 'folder'},
            'frontend': {'type': 'folder'},
            'README.md': {'type': 'file'},
            'package.json': {'type': 'file'},
            'requirements.txt': {'type': 'file'}
        },
        'apis': {
            'rest_endpoints': [
                '/api/users (FastAPI)', 
                '/api/login (Express)', 
                '/api/projects (FastAPI)',
                '/api/documents (FastAPI)',
                '/auth/register (Express)',
                '/auth/logout (Express)',
                '/api/search (FastAPI)',
                '/api/analytics (FastAPI)'
            ],
            'graphql_schemas': [],
            'route_files': [
                {'file': 'routes.py', 'framework': 'FastAPI', 'endpoints': 5},
                {'file': 'auth.js', 'framework': 'Express', 'endpoints': 3}
            ],
            'api_count': 8
        },
        'microservices': {
            'is_microservice': False,
            'services': [],
            'orchestration': None,
            'service_count': 0
        },
        'config_files': {
            'package_managers': ['npm/Node.js', 'pip/Python'],
            'ci_cd': ['GitHub Actions'],
            'containers': [],
            'frameworks': ['Next.js', 'FastAPI']
        }
    }
    
    db = SessionLocal()
    try:
        project = db.query(Project).filter(Project.id == project_id).first()
        
        if not project:
            print(f"❌ Project {project_id} not found")
            return False
        
        print(f"📊 Updating project: {project.name} (ID: {project_id})")
        
        project.git_metadata = json.dumps(test_metadata)
        db.commit()
        
        print(f"✅ Test metadata inserted successfully!")
        print(f"\n📺 NOW OPEN IN BROWSER:")
        print(f"   http://localhost:5173/projects/{project_id}")
        print(f"\n🔄 Refresh the page (F5) to see:")
        print(f"   ✨ AI Repository Analysis")
        print(f"   📊 Repository Metadata")  
        print(f"   📁 Repository Structure & Architecture (NEW!)")
        print(f"\n   You should see:")
        print(f"   • Folder tree with src/, tests/, docs/, etc.")
        print(f"   • 8 API endpoints detected")
        print(f"   • FastAPI and Express frameworks")
        print(f"   • Package managers and frameworks")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        db.rollback()
        return False
    finally:
        db.close()

if __name__ == "__main__":
    print("\n" + "="*70)
    print("🧪 INSERTING TEST GIT METADATA")
    print("="*70 + "\n")
    
    success = insert_test_metadata(7)
    
    if success:
        print("\n" + "="*70)
        print("✅ TEST DATA INSERTED - UI SHOULD NOW WORK!")
        print("="*70 + "\n")
    else:
        print("\n" + "="*70)
        print("❌ FAILED - Check if backend server is running")
        print("="*70 + "\n")

