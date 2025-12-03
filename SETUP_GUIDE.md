# DevCollab Platform - Setup Guide

This guide will help you set up and run the DevCollab platform on your local machine.

## Prerequisites

Before starting, ensure you have the following installed:

### 1. PostgreSQL (v14 or higher)
```bash
# macOS
brew install postgresql@14
brew services start postgresql@14

# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

### 2. Python (3.9 or higher)
```bash
# macOS
brew install python@3.9

# Ubuntu/Debian
sudo apt install python3.9 python3.9-venv python3-pip

# Windows
# Download from https://www.python.org/downloads/
```

### 3. Node.js (v18 or higher)
```bash
# macOS
brew install node@18

# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Windows
# Download from https://nodejs.org/
```

### 4. Ollama
```bash
# macOS
brew install ollama

# Linux
curl https://ollama.ai/install.sh | sh

# Windows
# Download from https://ollama.ai/download
```

### 5. Git
```bash
# macOS
brew install git

# Ubuntu/Debian
sudo apt install git

# Windows
# Download from https://git-scm.com/download/win
```

### 6. Tesseract OCR (Optional - for image OCR)
```bash
# macOS
brew install tesseract

# Ubuntu/Debian
sudo apt install tesseract-ocr

# Windows
# Download from https://github.com/UB-Mannheim/tesseract/wiki
```

## Step-by-Step Setup

### Step 1: Clone/Download the Project
```bash
cd /Users/a473496/Desktop/Demos/TataSons/CollabProject
```

### Step 2: Setup PostgreSQL Database
```bash
# Create database
createdb devcollab_db

# Create user (if not exists)
psql -c "CREATE USER devcollab WITH PASSWORD 'devcollab123';"

# Grant privileges
psql devcollab_db -c "GRANT ALL PRIVILEGES ON DATABASE devcollab_db TO devcollab;"

# Enable pgvector extension
psql devcollab_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
```

### Step 3: Setup Ollama
```bash
# Start Ollama service (keep this terminal open)
ollama serve
```

In a new terminal:
```bash
# Pull the model (this may take several minutes)
ollama pull gpt-oss:latest

# Verify model is available
ollama list
```

### Step 4: Setup Backend
```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# macOS/Linux:
source venv/bin/activate
# Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create storage directories
mkdir -p ../storage/documents
mkdir -p ../storage/temp_git

# Seed database with initial data
python seed_data.py
```

Expected output:
```
✓ pgvector extension enabled
✓ Database tables created
🌱 Seeding database...
✓ Created company: Tata Consultancy Services
...
✅ Database seeded successfully!
```

### Step 5: Setup Frontend
```bash
cd ../frontend

# Install dependencies
npm install
```

## Running the Application

### Option 1: Automated Start (Recommended)
```bash
# From the project root directory
chmod +x run.sh
./run.sh
```

This will start both backend and frontend automatically.

### Option 2: Manual Start

#### Terminal 1 - Ollama (if not already running)
```bash
ollama serve
```

#### Terminal 2 - Backend
```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

#### Terminal 3 - Frontend
```bash
cd frontend
npm run dev
```

## Accessing the Application

Once everything is running:

1. **Frontend**: http://localhost:5173
2. **Backend API**: http://localhost:8000
3. **API Documentation**: http://localhost:8000/docs

## Test Accounts

### Admin Accounts (Full Access)
- **Username**: `admin` | **Password**: `admin123`
- **Username**: `admin_tcs` | **Password**: `admin123`

### Contributor Accounts (Create Projects, Upload Docs)
- **Username**: `contributor_tcs` | **Password**: `contributor123`
- **Username**: `contributor_motors` | **Password**: `contributor123`
- **Username**: `contributor_steel` | **Password**: `contributor123`

### Viewer Accounts (Read-Only)
- **Username**: `viewer_tcs` | **Password**: `viewer123`
- **Username**: `viewer_motors` | **Password**: `viewer123`
- **Username**: `viewer_steel` | **Password**: `viewer123`

## Testing the Features

### 1. Login
- Navigate to http://localhost:5173
- Use any test account above
- You'll be redirected to the dashboard

### 2. Create a Project (as Contributor/Admin)
- Click "New Project" button
- Fill in:
  - **Name**: "Test Project"
  - **Description**: "My test project"
  - **Git URL**: Use a public repository like:
    - `https://github.com/octocat/Hello-World.git`
    - `https://github.com/python/cpython.git`
  - Select taxonomy items (domains, technology, methodology)
- Click "Create Project"
- The system will clone and analyze the repository in the background

### 3. Upload Documents
- Open any project
- Click "Upload" button
- Select a file (PDF, DOCX, TXT, etc.)
- The document will be processed with AI analysis

### 4. Search Projects
- Click "Search" in the sidebar
- Try natural language queries like:
  - "machine learning projects"
  - "python web applications"
  - "microservices architecture"
- Use filters for taxonomy-based search

### 5. Admin Functions (as Admin)
- Login as admin
- Click "Admin" in the sidebar
- Manage:
  - Users and their roles
  - Companies
  - Taxonomy items

## Troubleshooting

### Issue: "Connection refused" to Ollama
**Solution**: Make sure Ollama is running
```bash
ollama serve
```

### Issue: "Model not found"
**Solution**: Pull the model
```bash
ollama pull gpt-oss:latest
```

### Issue: PostgreSQL connection error
**Solution**: Check PostgreSQL is running
```bash
# macOS
brew services list
brew services start postgresql@14

# Linux
sudo systemctl status postgresql
sudo systemctl start postgresql
```

### Issue: Port already in use
**Solution**: Kill the process or change the port
```bash
# Find and kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Find and kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

### Issue: Database errors
**Solution**: Reset the database
```bash
dropdb devcollab_db
createdb devcollab_db
psql devcollab_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
cd backend && python seed_data.py
```

### Issue: Frontend build errors
**Solution**: Clear cache and reinstall
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Stopping the Application

If using the automated script:
- Press `Ctrl+C` in the terminal running `run.sh`

If running manually:
- Press `Ctrl+C` in each terminal (Backend, Frontend, Ollama)

## Next Steps

After successful setup:

1. **Explore the UI**: Navigate through all pages
2. **Test Different Roles**: Login with different role accounts
3. **Create Projects**: Add your own Git repositories
4. **Upload Documents**: Test document processing
5. **Try Semantic Search**: Experiment with different queries
6. **Admin Features**: Manage taxonomy and users

## Production Deployment Notes

For production deployment, you'll need to:

1. Use environment variables for secrets
2. Set up proper database credentials
3. Configure HTTPS/SSL
4. Use a production-grade web server (e.g., Nginx)
5. Set up proper logging and monitoring
6. Configure backups
7. Use a dedicated Ollama instance

## Support

For issues:
1. Check the troubleshooting section above
2. Review API documentation at http://localhost:8000/docs
3. Check backend logs in the terminal
4. Check browser console for frontend errors

---

**Estimated Setup Time**: 15-30 minutes
**Recommended System**: 8GB RAM, 20GB free disk space

