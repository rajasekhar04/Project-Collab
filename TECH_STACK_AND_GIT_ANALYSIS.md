# 📊 Tech Stack & Git Analysis Architecture

## 1️⃣ Technology Stack

### Backend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **FastAPI** | 0.104.1 | Modern Python web framework for building APIs |
| **Uvicorn** | 0.24.0 | ASGI server for running FastAPI |
| **SQLAlchemy** | 2.0.23 | ORM (Object-Relational Mapping) for database |
| **PostgreSQL** | Latest | Relational database (via psycopg2-binary) |
| **pgvector** | 0.2.3 | PostgreSQL extension for vector similarity search |
| **GitPython** | 3.1.40 | Python library for Git repository operations |
| **python-jose** | 3.3.0 | JWT (JSON Web Token) for authentication |
| **Passlib** | 1.7.4 | Password hashing (bcrypt) |
| **PyPDF2** | 3.0.1 | PDF document processing |
| **python-docx** | 1.1.0 | Word document processing |
| **Pillow** | 10.1.0 | Image processing |
| **pytesseract** | 0.3.10 | OCR (Optical Character Recognition) |
| **httpx** | 0.25.2 | Async HTTP client for Ollama API calls |
| **Alembic** | 1.13.0 | Database migrations |
| **Pydantic** | 2.5.0 | Data validation and settings |

### Frontend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | UI library |
| **TypeScript** | 5.3.2 | Type-safe JavaScript |
| **Vite** | 5.0.6 | Build tool and dev server |
| **React Router DOM** | 6.20.0 | Client-side routing |
| **Zustand** | 4.4.7 | State management (lightweight) |
| **Axios** | 1.6.2 | HTTP client for API calls |
| **Tailwind CSS** | 3.3.6 | Utility-first CSS framework |
| **shadcn/ui** | Custom | UI components (Card, Button, etc.) |
| **Lucide React** | 0.294.0 | Icon library |
| **React Hook Form** | 7.48.2 | Form handling |
| **React Markdown** | 10.1.0 | Markdown rendering |
| **remark-gfm** | 4.0.1 | GitHub Flavored Markdown support |
| **TanStack Query** | 5.12.2 | Data fetching and caching |

### AI/ML Stack

| Technology | Purpose |
|------------|---------|
| **Ollama** | Local LLM deployment (gpt-oss:latest model) |
| **pgvector** | Vector embeddings storage and semantic search |
| **Sentence Transformers** | 384-dimension embeddings |

### Database Schema

| Component | Purpose |
|-----------|---------|
| **PostgreSQL** | Main relational database |
| **pgvector Extension** | Vector similarity search for semantic search |
| **SQLAlchemy ORM** | Python-database mapping |
| **Alembic** | Schema migrations |

### Authentication & Security

| Component | Purpose |
|-----------|---------|
| **JWT (JSON Web Tokens)** | Stateless authentication |
| **Bcrypt** | Password hashing |
| **python-jose** | JWT encoding/decoding |
| **CORS Middleware** | Cross-Origin Resource Sharing |
| **Role-Based Access Control (RBAC)** | Admin, Contributor, Viewer roles |

### File Storage

| Component | Purpose |
|-----------|---------|
| **Local File System** | Document storage |
| **Temp Directories** | Git repository cloning |
| **Organized Structure** | `uploads/{company_id}/{project_id}/` |

---

## 2️⃣ Git URL Access & Metadata Extraction

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     USER SUBMITS GIT URL                     │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 1: URL Validation (GitService.validate_git_url)       │
│  • Detects provider: GitHub, GitLab, BitBucket, Generic     │
│  • Validates format (https:// or git@)                       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 2: Authentication Handling                             │
│  • Public Repos: Use URL directly                            │
│  • Private Repos: Insert PAT (Personal Access Token)         │
│    Example: https://TOKEN@github.com/user/repo.git          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 3: Repository Cloning (GitPython)                      │
│  • Uses: Repo.clone_from(auth_url, temp_dir, depth=1)       │
│  • Shallow clone (depth=1) for speed                         │
│  • Cloned to temporary directory                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 4: Metadata Extraction                                 │
│  ├── Git Metadata                                            │
│  │   • Branches (repo.refs)                                  │
│  │   • Default branch (repo.active_branch)                   │
│  │   • Commit count (repo.iter_commits)                      │
│  │   • Latest commit (author, date, message)                 │
│  │   • Contributors (unique commit authors)                  │
│  │                                                            │
│  ├── File System Analysis (os.walk)                          │
│  │   • Total file count                                      │
│  │   • Language detection (by file extension)                │
│  │   • README.md extraction (up to 5000 chars)               │
│  │   • LICENSE file detection                                │
│  │   • Test directory detection                              │
│  │   • Docs directory detection                              │
│  │                                                            │
│  ├── Folder Structure (Recursive Tree)                       │
│  │   • Build directory tree (max 3 levels)                   │
│  │   • Exclude: .git, node_modules, venv, etc.               │
│  │                                                            │
│  ├── API Detection (Regex Patterns)                          │
│  │   • FastAPI: @app.(get|post|put|delete|patch)            │
│  │   • Flask: @app.route                                     │
│  │   • Express: app.(get|post|put|delete)                    │
│  │   • Spring Boot: @RequestMapping, @GetMapping, etc.       │
│  │   • Laravel: Route::get/post/etc.                         │
│  │   • GraphQL: schema detection                             │
│  │                                                            │
│  ├── Microservices Detection                                 │
│  │   • Docker Compose: docker-compose.yml parsing            │
│  │   • Kubernetes: deployment.yaml, service.yaml             │
│  │   • Service names and counts                              │
│  │                                                            │
│  └── Configuration Files Detection                           │
│      • Package Managers: package.json, requirements.txt      │
│      • CI/CD: .github/workflows, .gitlab-ci.yml              │
│      • Containers: Dockerfile, docker-compose.yml            │
│      • Frameworks: next.config.js, angular.json, etc.        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 5: AI Analysis (Ollama)                                │
│  • Generate embeddings (384-dim vector)                      │
│  • Generate structured summary (6 sections)                  │
│  • Semantic search capability                                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 6: Database Storage                                    │
│  • git_metadata: JSON with all extracted data                │
│  • ai_summary: Structured text analysis                      │
│  • embedding: 384-dim vector for search                      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 7: Cleanup                                              │
│  • Delete temporary clone directory                          │
│  • Keep metadata in database                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 3️⃣ Detailed Git Analysis Process

### Step 1: URL Validation
```python
# File: backend/app/services/git_service.py

def validate_git_url(git_url: str) -> Tuple[bool, str]:
    patterns = {
        'github': r'(https?://github\.com/|git@github\.com:)',
        'gitlab': r'(https?://gitlab\.com/|git@gitlab\.com:)',
        'bitbucket': r'(https?://bitbucket\.org/|git@bitbucket\.org:)',
    }
    
    for provider, pattern in patterns.items():
        if re.search(pattern, git_url):
            return True, provider
    
    if git_url.startswith('https://') or git_url.startswith('git@'):
        return True, 'generic'
    
    return False, ''
```

**Detects:**
- GitHub, GitLab, BitBucket URLs
- HTTPS URLs (`https://github.com/user/repo.git`)
- SSH URLs (`git@github.com:user/repo.git`)
- Generic Git servers

---

### Step 2: Authentication

#### Public Repositories
```python
# URL used as-is
git_url = "https://github.com/user/repo.git"
```

#### Private Repositories (PAT)
```python
# Token inserted into URL
auth_url = git_url.replace('https://', f'https://{token}@')
# Result: "https://ghp_xxxx@github.com/user/repo.git"
```

**How PAT Works:**
1. User provides Personal Access Token during project creation
2. Token is encrypted and stored in `git_integrations` table
3. Token is decrypted and inserted into URL for cloning
4. GitPython uses authenticated URL to access private repos

---

### Step 3: Repository Cloning

```python
# File: backend/app/services/git_service.py

def clone_and_analyze(git_url: str, token: Optional[str] = None, temp_dir: Optional[str] = None):
    # Prepare authentication
    auth_url = git_url
    if token and 'https://' in git_url:
        auth_url = git_url.replace('https://', f'https://{token}@')
    
    # Clone repository (shallow clone for speed)
    repo = Repo.clone_from(auth_url, temp_dir, depth=1)
```

**Key Points:**
- **Shallow Clone:** `depth=1` only fetches the latest commit (faster)
- **Temporary Directory:** `tempfile.mkdtemp()` creates unique temp folder
- **GitPython Library:** Wraps native Git commands
- **Authentication:** PAT embedded in URL for private repos

---

### Step 4: Metadata Extraction

#### 4.1 Git Metadata
```python
# Branches
branches = [ref.name for ref in repo.refs]

# Default branch
default_branch = repo.active_branch.name

# Commit count
commit_count = len(list(repo.iter_commits(max_count=100)))

# Latest commit
latest_commit = list(repo.iter_commits(max_count=1))[0]
commit_author = latest_commit.author.name
commit_date = latest_commit.committed_datetime.isoformat()
commit_message = latest_commit.message.strip()

# Contributors
contributors = set()
for commit in repo.iter_commits(max_count=50):
    contributors.add(commit.author.name)
```

#### 4.2 File System Analysis
```python
# Walk through all files
for root, dirs, files in os.walk(temp_dir):
    if '.git' in root:
        continue  # Skip .git directory
    
    # Check directory names
    dir_name = os.path.basename(root)
    if dir_name.lower() in ['test', 'tests', '__tests__', 'spec']:
        has_tests = True
    if dir_name.lower() in ['docs', 'documentation', 'doc']:
        has_docs = True
    
    for file in files:
        file_count += 1
        ext = os.path.splitext(file)[1]
        
        # Count language files
        if ext:
            languages[ext] = languages.get(ext, 0) + 1
        
        # Extract README
        if file.lower().startswith('readme'):
            with open(file_path, 'r') as f:
                readme_content = f.read()[:5000]  # First 5000 chars
        
        # Detect LICENSE
        if file.lower().startswith('license'):
            has_license = True
```

#### 4.3 Folder Structure
```python
def _build_directory_tree(path: str, level: int = 0, max_level: int = 3):
    """Recursively build directory tree"""
    if level >= max_level:
        return {}
    
    tree = {}
    for item in os.listdir(path):
        if item.startswith('.'):
            continue  # Skip hidden files
        
        item_path = os.path.join(path, item)
        if os.path.isdir(item_path):
            if item.lower() in ['node_modules', 'venv', '.git', '__pycache__']:
                tree[item] = "EXCLUDED"
            else:
                tree[item] = _build_directory_tree(item_path, level + 1)
        else:
            tree[item] = "FILE"
    
    return tree
```

#### 4.4 API Detection
```python
# Regex patterns for different frameworks
patterns = {
    'FastAPI': r"@app\.(get|post|put|delete|patch)\(['\"]([^'\"]+)['\"].*\)",
    'Flask': r"@app\.route\(['\"]([^'\"]+)['\"].*\)",
    'Express': r"(app|router)\.(get|post|put|delete|patch)\(['\"]([^'\"]+)['\"].*\)",
    'Spring Boot': r"@(\w*Mapping)\(['\"]([^'\"]+)['\"].*\)",
    'Laravel': r"Route::(get|post|put|delete|patch)\(['\"]([^'\"]+)['\"].*\)",
    'GraphQL': r"(graphql|apollo|schema)\.(buildSchema|makeExecutableSchema)"
}

# Scan code files
for file_path in python_js_java_files:
    with open(file_path, 'r') as f:
        content = f.read()
        for framework, pattern in patterns.items():
            endpoints = re.findall(pattern, content)
            if endpoints:
                apis['frameworks'][framework] += 1
                apis['endpoints'].extend(endpoints)
```

#### 4.5 Microservices Detection
```python
# Docker Compose
if 'docker-compose.yml' exists:
    with open('docker-compose.yml') as f:
        compose = yaml.safe_load(f)
        services = compose.get('services', {}).keys()
        microservices = {
            'detected': True,
            'type': 'Docker Compose',
            'services': list(services)
        }

# Kubernetes
for yaml_file in k8s_files:
    doc = yaml.safe_load(file)
    if doc.get('kind') in ['Deployment', 'Service']:
        microservices['detected'] = True
        microservices['type'] = 'Kubernetes'
        microservices['services'].append(doc['metadata']['name'])
```

#### 4.6 Configuration Files Detection
```python
config_files = {
    'Package Managers': {
        'npm': 'package.json',
        'pip': 'requirements.txt',
        'Maven': 'pom.xml',
        'Gradle': 'build.gradle',
    },
    'CI/CD': {
        'GitHub Actions': '.github/workflows/',
        'GitLab CI': '.gitlab-ci.yml',
    },
    'Containers': {
        'Docker': 'Dockerfile',
        'Docker Compose': 'docker-compose.yml',
    },
    # ... more categories
}
```

---

### Step 5: AI Analysis with Ollama

```python
# File: backend/app/services/ai_service.py

async def analyze_project(analysis_data: Dict):
    # Build structured prompt
    prompt = f"""
    Analyze this Git repository:
    - Files: {analysis_data['file_count']}
    - Languages: {analysis_data['languages']}
    - APIs: {analysis_data['apis']}
    - Microservices: {analysis_data['microservices']}
    
    Generate analysis in this format:
    ## 1. Repository Metadata
    ## 2. Folder Structure
    ## 3. Microservices Overview
    ## 4. API Inventory
    ## 5. Key Documents
    ## 6. Dependencies Summary
    """
    
    # Call Ollama API
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:11434/api/generate",
            json={"model": "gpt-oss:latest", "prompt": prompt}
        )
    
    # Generate embedding
    embedding_response = await client.post(
        "http://localhost:11434/api/embeddings",
        json={"model": "gpt-oss:latest", "prompt": summary_text}
    )
    embedding = embedding_response.json()['embedding']
    
    return {
        'summary': structured_analysis,
        'embedding': embedding  # 384-dimensional vector
    }
```

---

### Step 6: Database Storage

```python
# File: backend/app/api/projects.py

# Store all metadata as JSON
project.git_metadata = json.dumps({
    'branches': analysis['branches'],
    'default_branch': analysis['default_branch'],
    'commit_count': analysis['commit_count'],
    'last_commit_author': analysis['last_commit_author'],
    'last_commit_date': analysis['last_commit_date'],
    'contributors': analysis['contributors'],
    'file_count': analysis['file_count'],
    'languages': analysis['languages'],
    'has_license': analysis['has_license'],
    'has_tests': analysis['has_tests'],
    'has_docs': analysis['has_docs'],
    'readme_content': analysis['readme_content'],
    'folder_structure': analysis['folder_structure'],
    'apis': analysis['apis'],
    'microservices': analysis['microservices'],
    'config_files': analysis['config_files']
})

# Store AI analysis
project.ai_summary = ai_analysis['summary']
project.embedding = ai_analysis['embedding']  # pgvector column

db.commit()
```

**Database Tables:**
- `projects`: Main project info + git_metadata (JSONB)
- `git_integrations`: Encrypted PAT tokens
- `embedding` column uses pgvector for semantic search

---

## 4️⃣ Key Technical Features

### Shallow Cloning
```python
Repo.clone_from(url, temp_dir, depth=1)
```
**Benefit:** Only fetches latest commit, 10-100x faster than full clone

### PAT Authentication
```python
# Token inserted into URL
url = "https://ghp_token@github.com/user/private-repo.git"
```
**Security:** Token encrypted in database, decrypted only for cloning

### Background Analysis
```python
# FastAPI BackgroundTasks
background_tasks.add_task(analyze_project_background, project_id, git_url, token)
```
**UX:** User doesn't wait, analysis happens asynchronously

### Semantic Search
```python
# pgvector similarity search
SELECT * FROM projects 
ORDER BY embedding <-> query_embedding 
LIMIT 10
```
**AI-Powered:** Find similar projects by meaning, not just keywords

### Comprehensive Metadata
- **15+ data points** extracted per repository
- **Regex-based** API detection (6 frameworks)
- **YAML parsing** for Docker Compose & Kubernetes
- **Recursive** folder structure analysis

---

## 5️⃣ Data Flow Summary

```
User Input (Git URL + Optional PAT)
          ↓
Validate URL & Detect Provider
          ↓
Clone Repository (with auth if private)
          ↓
Extract Metadata:
  • Git (commits, branches, contributors)
  • Files (count, languages, README)
  • Structure (folders, APIs, microservices)
  • Config (package managers, CI/CD, frameworks)
          ↓
AI Analysis (Ollama):
  • Generate structured summary
  • Generate embeddings
          ↓
Store in PostgreSQL:
  • git_metadata (JSONB)
  • ai_summary (TEXT)
  • embedding (VECTOR)
          ↓
Cleanup (delete temp clone)
          ↓
Display in Frontend:
  • README Viewer (markdown)
  • AI Analysis (6 sections)
  • Git Metadata Cards
  • Repository Structure
```

---

## 6️⃣ Technologies in Action

### GitPython Library
```python
from git import Repo

# Clone
repo = Repo.clone_from(url, path, depth=1)

# Get branches
branches = [ref.name for ref in repo.refs]

# Iterate commits
for commit in repo.iter_commits(max_count=50):
    author = commit.author.name
    date = commit.committed_datetime
    message = commit.message
```

### pgvector for Semantic Search
```sql
-- Create vector column
ALTER TABLE projects ADD COLUMN embedding vector(384);

-- Similarity search (cosine distance)
SELECT * FROM projects 
ORDER BY embedding <-> '[0.1, 0.2, ...]'::vector 
LIMIT 10;
```

### Ollama Integration
```python
# Generate text
POST http://localhost:11434/api/generate
{
  "model": "gpt-oss:latest",
  "prompt": "Analyze this repository..."
}

# Generate embeddings
POST http://localhost:11434/api/embeddings
{
  "model": "gpt-oss:latest",
  "prompt": "Repository content..."
}
```

---

## ✅ Summary

### Tech Stack
- **Backend:** FastAPI + SQLAlchemy + PostgreSQL + pgvector
- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **AI:** Ollama (gpt-oss:latest) + pgvector
- **Git:** GitPython library
- **Auth:** JWT + Bcrypt + PAT support

### Git Analysis Process
1. **Validate** URL and detect provider
2. **Authenticate** with PAT for private repos
3. **Clone** repository (shallow, temporary)
4. **Extract** 15+ metadata points
5. **Analyze** with AI (Ollama)
6. **Store** in PostgreSQL (JSONB + vector)
7. **Display** beautifully in React frontend

**Result:** Comprehensive repository analysis without manual work! 🚀

