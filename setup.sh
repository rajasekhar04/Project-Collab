#!/bin/bash

echo "🚀 Setting up DevCollab Platform..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Python 3 found${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found${NC}"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ PostgreSQL found${NC}"

# Check Ollama
if ! command -v ollama &> /dev/null; then
    echo -e "${YELLOW}⚠️  Ollama not found. Please install it from https://ollama.ai${NC}"
    echo "   brew install ollama (macOS)"
    exit 1
fi
echo -e "${GREEN}✓ Ollama found${NC}"

echo ""
echo "🗄️  Setting up PostgreSQL database..."

# Create database
createdb devcollab_db 2>/dev/null || echo "Database already exists"

# Create user and grant privileges
psql devcollab_db -c "CREATE USER devcollab WITH PASSWORD 'devcollab123';" 2>/dev/null || echo "User already exists"
psql devcollab_db -c "GRANT ALL PRIVILEGES ON DATABASE devcollab_db TO devcollab;" 2>/dev/null
psql devcollab_db -c "CREATE EXTENSION IF NOT EXISTS vector;" 2>/dev/null

echo -e "${GREEN}✓ Database setup complete${NC}"

echo ""
echo "📦 Setting up Backend..."

cd backend

# Install dependencies globally for user
echo "Installing Python dependencies..."
python3 -m pip install --user -q -r requirements.txt

# Create storage directories
mkdir -p ../storage/documents
mkdir -p ../storage/temp_git

# Seed database
echo "🌱 Seeding database with initial data..."
python3 seed_data.py

echo -e "${GREEN}✓ Backend setup complete${NC}"

cd ..

echo ""
echo "📦 Setting up Frontend..."

cd frontend

# Install dependencies
npm install

echo -e "${GREEN}✓ Frontend setup complete${NC}"

cd ..

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Start Ollama (in a new terminal):"
echo "   ollama serve"
echo ""
echo "2. Pull the model (in another terminal):"
echo "   ollama pull gpt-oss:latest"
echo ""
echo "3. Start the backend (in this terminal):"
echo "   cd backend && source venv/bin/activate && uvicorn app.main:app --reload"
echo ""
echo "4. Start the frontend (in a new terminal):"
echo "   cd frontend && npm run dev"
echo ""
echo "5. Open http://localhost:5173 in your browser"
echo ""
echo "📝 Test login credentials:"
echo "   Admin: admin / admin123"
echo "   Contributor: contributor_tcs / contributor123"
echo "   Viewer: viewer_tcs / viewer123"
echo ""

