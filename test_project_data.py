import json
import psycopg2

conn = psycopg2.connect(
    dbname="devcollab_db",
    user="devcollab",
    password="devcollab123",
    host="localhost",
    port="5432"
)
cur = conn.cursor()
cur.execute("SELECT id, name, git_metadata FROM projects WHERE id=13")
row = cur.fetchone()

if row:
    project_id, name, git_metadata_str = row
    print(f"Project: {name} (ID: {project_id})")
    
    if git_metadata_str:
        metadata = json.loads(git_metadata_str)
        print(f"\n✓ Has folder_structure: {bool(metadata.get('folder_structure'))}")
        print(f"✓ Has apis: {bool(metadata.get('apis'))}")
        print(f"✓ Has microservices: {bool(metadata.get('microservices'))}")
        print(f"✓ Has config_files: {bool(metadata.get('config_files'))}")
        print(f"✓ Has readme_content: {bool(metadata.get('readme_content'))}")
        
        if metadata.get('folder_structure'):
            print(f"\nFolder structure keys: {list(metadata['folder_structure'].keys())[:5]}")
        
        if metadata.get('apis'):
            print(f"\nAPIs: {metadata['apis']}")
        
        if metadata.get('readme_content'):
            print(f"\nREADME length: {len(metadata['readme_content'])} chars")
            print(f"README preview: {metadata['readme_content'][:200]}")
        else:
            print("\n❌ README is empty or null")
    else:
        print("No git_metadata")

conn.close()
