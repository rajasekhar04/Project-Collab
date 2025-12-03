# 🚀 Quick Start Guide

Get DevCollab up and running in 5 minutes!

## Prerequisites Check

Make sure you have these installed:
- ✅ PostgreSQL (v14+)
- ✅ Python 3.9+
- ✅ Node.js 18+
- ✅ Ollama
- ✅ Git

## Installation (One-Time Setup)

### 1. Automated Setup (Recommended)
```bash
cd /Users/a473496/Desktop/Demos/TataSons/CollabProject
chmod +x setup.sh
./setup.sh
```

This script will:
- Create PostgreSQL database
- Set up backend with Python virtual environment
- Install all dependencies
- Seed the database with test data
- Set up the frontend

### 2. Manual Setup (if automated fails)

**PostgreSQL:**
```bash
createdb devcollab_db
psql devcollab_db -c "CREATE USER devcollab WITH PASSWORD 'devcollab123';"
psql devcollab_db -c "GRANT ALL PRIVILEGES ON DATABASE devcollab_db TO devcollab;"
psql devcollab_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
```

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python seed_data.py
```

**Frontend:**
```bash
cd frontend
npm install
```

## Running the Application

### Option 1: Automated (Recommended)
```bash
./run.sh
```

### Option 2: Manual

**Terminal 1 - Ollama:**
```bash
ollama serve
```

**Terminal 2 - Pull Model (first time only):**
```bash
ollama pull gpt-oss:latest
```

**Terminal 3 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload
```

**Terminal 4 - Frontend:**
```bash
cd frontend
npm run dev
```

## Access the Application

🌐 **Frontend**: http://localhost:5173
📚 **API Docs**: http://localhost:8000/docs

## Test Logins

| Role | Username | Password |
|------|----------|----------|
| **Admin** | admin | admin123 |
| **Contributor** | contributor_tcs | contributor123 |
| **Viewer** | viewer_tcs | viewer123 |

## Quick Test

1. **Login** as admin (admin/admin123)
2. **Create Project**: 
   - Click "New Project"
   - Git URL: `https://github.com/octocat/Hello-World.git`
   - Fill in details and submit
3. **Upload Document**: 
   - Open the project
   - Click "Upload"
   - Choose any PDF/DOCX file
4. **Search**: 
   - Go to Search page
   - Try: "hello world project"
5. **Admin Panel**: 
   - Click "Admin"
   - View users, companies, and taxonomy

## Common Issues

**Ollama not running?**
```bash
ollama serve
```

**Model not found?**
```bash
ollama pull gpt-oss:latest
```

**Port conflicts?**
```bash
# Kill processes on ports
lsof -ti:8000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

**Database errors?**
```bash
dropdb devcollab_db
createdb devcollab_db
cd backend && python seed_data.py
```

## Architecture Overview

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   React Frontend │─────▶│  FastAPI Backend │─────▶│   PostgreSQL    │
│  (Port 5173)    │      │   (Port 8000)    │      │   + pgvector    │
└─────────────────┘      └──────────────────┘      └─────────────────┘
                                   │
                                   ▼
                         ┌──────────────────┐
                         │  Ollama Service  │
                         │  gpt-oss:latest  │
                         └──────────────────┘
```

## Key Features to Test

✅ **Git Integration**: Add projects via Git URL
✅ **AI Analysis**: Automatic code and document analysis
✅ **Semantic Search**: Natural language project search
✅ **Document Upload**: Support for PDF, DOCX, etc.
✅ **Role-Based Access**: Admin, Contributor, Viewer
✅ **Taxonomy System**: Domain → Technology → Methodology
✅ **Multi-Company**: Company-based isolation

## Need Help?

- 📖 Full guide: `SETUP_GUIDE.md`
- 📘 Detailed docs: `README.md`
- 🔧 API reference: http://localhost:8000/docs

## Stopping the Application

If using automated script:
```bash
# Press Ctrl+C in the terminal running run.sh
```

If running manually:
```bash
# Press Ctrl+C in each terminal
```

---

**Setup Time**: ~10 minutes
**Ready to code!** 🎉

