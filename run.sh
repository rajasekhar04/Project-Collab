#!/bin/bash

echo "🚀 Starting DevCollab Platform..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/version > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Ollama is not running!${NC}"
    echo "Please start Ollama in another terminal:"
    echo "  ollama serve"
    echo ""
    read -p "Press Enter when Ollama is running..."
fi

# Check if model is available
echo "Checking if gpt-oss:latest model is available..."
if ! ollama list 2>/dev/null | grep -q "gpt-oss:latest"; then
    echo -e "${YELLOW}⚠️  Model gpt-oss:latest not found!${NC}"
    echo "Pulling model (this may take a few minutes)..."
    ollama pull gpt-oss:latest
fi

echo -e "${GREEN}✓ Ollama is ready${NC}"
echo ""

# Kill any existing processes on ports
echo "Checking for existing services..."
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null
lsof -ti:5174 | xargs kill -9 2>/dev/null
sleep 2

# Start backend
echo "🔧 Starting Backend..."
cd backend

# Start backend in background (no venv needed, packages installed globally)
python3 -m uvicorn app.main:app --reload --port 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!

echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
echo "   API: http://localhost:8000"
echo "   Docs: http://localhost:8000/docs"
echo "   Logs: backend.log"

cd ..

# Wait for backend to be ready
echo ""
echo "⏳ Waiting for backend to be ready..."
for i in {1..15}; do
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backend is ready!${NC}"
        break
    fi
    sleep 1
    echo -n "."
done
echo ""

# Start frontend
echo ""
echo "🎨 Starting Frontend..."
cd frontend

npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!

echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
echo "   URL: http://localhost:5173 (or 5174 if 5173 is busy)"
echo "   Logs: frontend.log"

cd ..

# Wait for frontend to be ready
sleep 3

echo ""
echo -e "${GREEN}✅ DevCollab Platform is running!${NC}"
echo ""
echo "🌐 Open http://localhost:5173 in your browser"
echo "   (If port 5173 is busy, try http://localhost:5174)"
echo ""
echo "📝 Test login credentials:"
echo "   Admin: admin / admin123"
echo "   Contributor: contributor_tcs / contributor123"
echo "   Viewer: viewer_tcs / viewer123"
echo ""
echo "📋 View logs:"
echo "   Backend: tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for user interrupt
trap "echo ''; echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait

