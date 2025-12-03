# DevCollab - Multi-Company Developer Collaboration Platform

A fully-featured MVP of a secure, multi-company, AI-powered Developer Collaboration Platform with Git integration, semantic search, and role-based access control.

## 🌟 Features

- **Git-Only Code Source**: Projects registered via Git URLs (GitHub, GitLab, Bitbucket)
- **AI-Powered Analysis**: Uses Ollama (gpt-oss:latest) for code analysis and semantic search
- **Semantic Search**: pgvector-powered search across projects and documents
- **Document Management**: Upload and manage non-code documents (PDF, DOCX, MD, etc.)
- **Fixed 3-Level Taxonomy**: Domain → Technology → Methodology classification
- **Role-Based Access Control**: Admin, Contributor, and Viewer roles with granular permissions
- **Local Storage**: All data stored locally using PostgreSQL and filesystem
- **Modern UI**: Sleek React frontend with Tailwind CSS

## 🏗️ Architecture

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL with pgvector extension
- **AI**: Ollama with gpt-oss:latest model
- **Authentication**: JWT tokens
- **Git Integration**: GitPython with temporary cloning
- **Document Processing**: PyPDF2, python-docx, pytesseract

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **State Management**: Zustand
- **UI**: Tailwind CSS + Custom Components
- **API Client**: Axios with interceptors

## 📋 Prerequisites

1. **PostgreSQL** (v14+) with pgvector extension
2. **Python** (3.9+)
3. **Node.js** (18+) and npm
4. **Ollama** installed and running locally
5. **Git** installed
6. **Tesseract OCR** (optional, for image OCR)

## 🚀 Quick Start

### 1. Install Ollama and Model

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama service
ollama serve

# In another terminal, pull the model
ollama pull gpt-oss:latest
```

### 2. Setup PostgreSQL

```bash
# Create database
createdb devcollab_db

# Create user
psql devcollab_db -c "CREATE USER devcollab WITH PASSWORD 'devcollab123';"
psql devcollab_db -c "GRANT ALL PRIVILEGES ON DATABASE devcollab_db TO devcollab;"

# Enable pgvector extension
psql devcollab_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
```

### 3. Setup Backend

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations and seed data
python seed_data.py

# Start backend server
uvicorn app.main:app --reload --port 8000
```

The backend will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 👥 Test Accounts

### Admin Accounts
- **Username**: `admin` | **Password**: `admin123`
- **Username**: `admin_tcs` | **Password**: `admin123`

### Contributor Accounts
- **Username**: `contributor_tcs` | **Password**: `contributor123`
- **Username**: `contributor_motors` | **Password**: `contributor123`
- **Username**: `contributor_steel` | **Password**: `contributor123`

### Viewer Accounts
- **Username**: `viewer_tcs` | **Password**: `viewer123`
- **Username**: `viewer_motors` | **Password**: `viewer123`
- **Username**: `viewer_steel` | **Password**: `viewer123`

## 🎯 Role Permissions

### Admin
- ✅ Full platform access
- ✅ Manage users and companies
- ✅ Manage taxonomy (domains, technologies, methodologies, categories, tech stacks)
- ✅ Create, edit, delete any project
- ✅ Upload and download all documents
- ✅ Full semantic search access

### Contributor
- ✅ Create new projects via Git URL
- ✅ Edit and manage own projects
- ✅ Upload documents to own projects
- ✅ Download code and documents
- ✅ Full semantic search access
- ❌ Cannot manage users or companies
- ❌ Cannot modify others' projects

### Viewer
- ✅ Search and browse projects
- ✅ View project details and AI summaries
- ✅ Read document metadata
- ❌ Cannot create or edit projects
- ❌ Cannot upload documents
- ❌ Cannot download files

## 📁 Project Structure

```
CollabProject/
├── backend/
│   ├── app/
│   │   ├── api/          # API routes
│   │   ├── core/         # Config, auth, database
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # Business logic
│   ├── requirements.txt
│   └── seed_data.py      # Database seeding
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── lib/          # Utilities
│   │   ├── store/        # State management
│   │   └── types/        # TypeScript types
│   └── package.json
├── storage/              # Local file storage
│   ├── documents/        # Uploaded documents
│   └── temp_git/         # Temporary git clones
└── README.md
```

## 🔧 Configuration

### Backend Configuration
Edit `backend/.env` or `backend/app/core/config.py`:

```python
DATABASE_URL=postgresql://devcollab:devcollab123@localhost:5432/devcollab_db
SECRET_KEY=your-secret-key
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=gpt-oss:latest
STORAGE_PATH=../storage
```

### Frontend Configuration
Create `frontend/.env`:

```
VITE_API_URL=http://localhost:8000
```

## 📚 API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🧪 Testing the Application

### 1. Login
- Go to `http://localhost:5173`
- Login with any test account

### 2. Create a Project (as Contributor/Admin)
- Click "New Project"
- Enter project details and a public Git URL (e.g., `https://github.com/octocat/Hello-World.git`)
- Select taxonomy items
- Submit (AI analysis will run in background)

### 3. Upload Documents
- Open a project
- Click "Upload" button
- Select PDF, DOCX, or other supported files
- Documents will be processed with AI analysis

### 4. Search Projects
- Go to "Search" page
- Enter natural language queries
- Use filters for taxonomy-based search

### 5. Admin Functions
- Login as admin
- Go to "Admin" page
- Manage users, companies, and taxonomy

## 🔍 Key Features Demonstrated

### Git Integration
- Validates Git URLs
- Supports private repos with Personal Access Tokens
- Temporary cloning for analysis (no permanent storage)
- Webhook support for re-analysis

### AI Analysis
- Generates embeddings using Ollama
- Creates project summaries
- Processes document content
- Powers semantic search

### Semantic Search
- Natural language queries
- Vector similarity search using pgvector
- Combined with structured filters
- Returns matching projects and documents

### Role-Based Access
- Enforced at API and UI levels
- Company-based isolation
- Granular permissions per action

## 🛠️ Troubleshooting

### Ollama Connection Issues
```bash
# Check if Ollama is running
curl http://localhost:11434/api/version

# Restart Ollama
ollama serve
```

### Database Issues
```bash
# Reset database
dropdb devcollab_db
createdb devcollab_db
cd backend && python seed_data.py
```

### Port Conflicts
- Backend: Change port in uvicorn command
- Frontend: Change port in `vite.config.ts`

## 📝 Development Notes

### Adding New Taxonomy Items
Login as admin and use the Admin page, or use the API:

```bash
curl -X POST http://localhost:8000/taxonomy/domains \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "IoT", "description": "Internet of Things"}'
```

### Re-analyzing Projects
Projects are analyzed on creation. To re-analyze:
- Open project detail page
- Click "Re-analyze" button (Admin/Owner only)

## 🚢 Production Deployment

For production deployment:
1. Use environment variables for all secrets
2. Enable HTTPS/SSL
3. Configure proper CORS origins
4. Use production PostgreSQL instance
5. Set up Ollama on a dedicated server
6. Configure backup strategies
7. Implement rate limiting
8. Add monitoring and logging

## 📄 License

This is an MVP demonstration project.

## 🤝 Support

For issues or questions, please refer to the API documentation at `/docs`.

---

**Built with**: FastAPI • React • PostgreSQL • Ollama • Tailwind CSS

