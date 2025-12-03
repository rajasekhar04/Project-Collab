#!/usr/bin/env python3
"""
Test README extraction for a specific Git repository
"""
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.services.git_service import GitService

# Test with Django repo (known to have README.rst)
git_url = "https://github.com/django/django.git"

print("=" * 70)
print("🧪 Testing README Extraction")
print("=" * 70)
print(f"Repository: {git_url}")
print()

git_service = GitService()
print("📥 Cloning and analyzing repository...")
print()

analysis = git_service.clone_and_analyze(git_url, None)

print("\n" + "=" * 70)
print("📊 ANALYSIS RESULTS")
print("=" * 70)

print(f"\nSuccess: {analysis.get('success')}")
print(f"Files: {analysis.get('file_count', 0)}")
print(f"Languages: {list(analysis.get('languages', {}).keys())[:5]}")

print(f"\n📄 README CONTENT:")
print(f"  Has readme_content key: {'readme_content' in analysis}")
print(f"  README is not None: {analysis.get('readme_content') is not None}")

if analysis.get('readme_content'):
    readme = analysis['readme_content']
    print(f"  README length: {len(readme)} characters")
    print(f"  README type: {type(readme)}")
    print(f"\n  First 200 chars:")
    print(f"  {'-' * 60}")
    print(f"  {readme[:200]}")
    print(f"  {'-' * 60}")
else:
    print(f"  ❌ README is None or empty!")
    print(f"  Raw value: {analysis.get('readme_content')}")

print(f"\n📁 FOLDER STRUCTURE:")
print(f"  Has folder_structure: {bool(analysis.get('folder_structure'))}")
if analysis.get('folder_structure'):
    print(f"  Top-level folders: {list(analysis.get('folder_structure', {}).keys())[:10]}")

print(f"\n🔌 APIs:")
print(f"  Has apis: {bool(analysis.get('apis'))}")
if analysis.get('apis'):
    print(f"  API count: {analysis['apis'].get('api_count', 0)}")

print(f"\n🐳 MICROSERVICES:")
print(f"  Has microservices: {bool(analysis.get('microservices'))}")
if analysis.get('microservices'):
    print(f"  Is microservice: {analysis['microservices'].get('is_microservice', False)}")

print("\n" + "=" * 70)
print("✅ Test Complete")
print("=" * 70)

