#!/usr/bin/env python3
"""
Test script to re-analyze a project with the new structured format.
This will trigger the AI analysis to generate the repository summary in the new format.
"""

import sys
import asyncio
from sqlalchemy.orm import Session
from backend.app.core.database import SessionLocal, engine
from backend.app.models.models import Project
from backend.app.services.git_service import GitService
from backend.app.services.ai_service import ai_service
import json
from datetime import datetime

async def reanalyze_project(project_id: int):
    """Re-analyze a specific project with the new structured format"""
    db = SessionLocal()
    try:
        # Get the project
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            print(f"❌ Project {project_id} not found!")
            return False
        
        print(f"🔍 Re-analyzing Project: {project.name} (ID: {project_id})")
        print(f"   Git URL: {project.git_url}")
        print(f"   Is Private: {project.is_private}")
        
        # Get PAT token if exists
        token = None
        if project.git_integration and project.git_integration.encrypted_token:
            token = project.git_integration.encrypted_token
            print(f"   Using PAT for authentication")
        
        # Clone and analyze with GitService
        print(f"\n📥 Step 1: Cloning and analyzing repository structure...")
        git_service = GitService()
        temp_dir = f"./temp_analysis/project_{project_id}"
        analysis = git_service.clone_and_analyze(project.git_url, token, temp_dir)
        
        if not analysis.get('success'):
            print(f"❌ Git analysis failed: {analysis.get('error')}")
            return False
        
        print(f"✅ Git analysis complete!")
        print(f"   - Files: {analysis.get('file_count', 0)}")
        print(f"   - Languages: {', '.join(list(analysis.get('languages', {}).keys())[:5])}")
        print(f"   - Contributors: {analysis.get('contributor_count', 0)}")
        print(f"   - Commits: {analysis.get('commit_count', 0)}")
        
        # Save git metadata first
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
            'folder_structure': analysis.get('folder_structure', {}),
            'apis': analysis.get('apis', {}),
            'microservices': analysis.get('microservices', {}),
            'config_files': analysis.get('config_files', {})
        })
        project.last_analyzed = datetime.utcnow()
        db.commit()
        db.refresh(project)
        print(f"✅ Git metadata saved to database")
        
        # Generate AI analysis with new structured format
        print(f"\n🤖 Step 2: Generating structured AI analysis...")
        try:
            ai_analysis = await ai_service.analyze_project(analysis)
            
            if ai_analysis.get('success') and ai_analysis.get('summary'):
                project.ai_summary = ai_analysis.get('summary')
                project.embedding = ai_analysis.get('embedding')
                db.commit()
                print(f"✅ AI analysis complete and saved!")
                print(f"\n{'='*70}")
                print(f"📊 STRUCTURED AI ANALYSIS PREVIEW:")
                print(f"{'='*70}")
                # Show first 500 chars of the structured analysis
                preview = ai_analysis.get('summary', '')[:800]
                print(preview)
                if len(ai_analysis.get('summary', '')) > 800:
                    print(f"\n... (truncated, see full analysis in UI) ...")
                print(f"{'='*70}\n")
            else:
                print(f"⚠️  AI analysis failed, but Git metadata is saved")
                print(f"   Error: {ai_analysis.get('error', 'Unknown error')}")
        except Exception as e:
            print(f"⚠️  AI analysis failed with exception: {str(e)}")
            print(f"   Git metadata is still saved and available")
        
        print(f"\n✅ Project {project_id} re-analysis complete!")
        print(f"\n🌐 View the results:")
        print(f"   Frontend: http://localhost:5173/projects/{project_id}")
        print(f"   (Make sure to refresh the page with F5)")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        db.close()


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 test_structured_analysis.py <project_id>")
        print("\nExample:")
        print("  python3 test_structured_analysis.py 7")
        sys.exit(1)
    
    try:
        project_id = int(sys.argv[1])
    except ValueError:
        print("❌ Error: Project ID must be a number")
        sys.exit(1)
    
    print(f"""
╔══════════════════════════════════════════════════════════════════════╗
║                                                                      ║
║         🔄 STRUCTURED AI ANALYSIS TEST - PROJECT {project_id:<3}                ║
║                                                                      ║
╚══════════════════════════════════════════════════════════════════════╝

This will re-analyze the project with the NEW structured format:
  ✓ Bold blue section headings
  ✓ Organized metadata, structure, APIs, dependencies
  ✓ Professional formatting with numbered sections
  ✓ Clear visual hierarchy

Starting analysis...
""")
    
    # Run the async function
    success = asyncio.run(reanalyze_project(project_id))
    
    if success:
        print(f"\n✅ SUCCESS! Check the project page to see the new format.")
        sys.exit(0)
    else:
        print(f"\n❌ FAILED! Check the errors above.")
        sys.exit(1)


if __name__ == "__main__":
    main()

