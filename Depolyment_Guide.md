Let me check the existing setup and provide you with comprehensive deployment instructions for a new VM.

[7 tools called]

Perfect! Here's a **complete deployment guide** for deploying this application on another VM:

---

# 🚀 **DEPLOYMENT GUIDE - Deploy to Another VM**

## **📋 VM Requirements**

### **Minimum Specifications:**
- **OS:** Ubuntu 20.04+ / CentOS 8+ / Amazon Linux 2
- **CPU:** 2+ cores (4+ recommended for AI)
- **RAM:** 4 GB minimum (8 GB recommended)
- **Disk:** 20 GB minimum (50 GB recommended)
- **Network:** Open ports 80, 443, 8000, 5173

---

## **🔧 OPTION 1: Manual Deployment (Quick & Simple)**

### **Step 1: Prepare the VM**

```bash
# SSH into your VM
ssh user@your-vm-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install basic tools
sudo apt install -y curl wget git build-essential
```

---

### **Step 2: Install Prerequisites**

#### **A. Install PostgreSQL 14+**

```bash
# Ubuntu/Debian
sudo apt install -y postgresql postgresql-contrib postgresql-server-dev-all

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify
psql --version
```

#### **B. Install Python 3.9+**

```bash
# Ubuntu/Debian
sudo apt install -y python3 python3-pip python3-venv

# Verify
python3 --version
pip3 --version
```

#### **C. Install Node.js 18+**

```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version
npm --version
```

#### **D. Install Ollama**

```bash
# Linux installation
curl https://ollama.ai/install.sh | sh

# Verify
ollama --version

# Start Ollama service
ollama serve &

# Pull the model
ollama pull gpt-oss:latest
# OR use a standard model:
ollama pull all-minilm  # Recommended (384 dims)
```

#### **E. Install Tesseract OCR (Optional)**

```bash
sudo apt install -y tesseract-ocr

# Verify
tesseract --version
```

---

### **Step 3: Transfer Application Files**

**Option A: Using SCP (if you have the files locally)**

```bash
# From your local machine:
cd /Users/a473496/Desktop/Demos/TataSons/
tar -czf CollabProject.tar.gz CollabProject/
scp CollabProject.tar.gz user@your-vm-ip:/home/user/

# On VM:
tar -xzf CollabProject.tar.gz
cd CollabProject
```

**Option B: Using Git (if in repository)**

```bash
# On VM:
cd /home/user/
git clone https://your-repo-url/CollabProject.git
cd CollabProject
```

**Option C: Direct Copy (exclude unnecessary files)**

```bash
# From local machine, exclude node_modules, __pycache__, logs:
rsync -avz --exclude 'node_modules' --exclude '__pycache__' \
      --exclude '*.log' --exclude 'storage' \
      /Users/a473496/Desktop/Demos/TataSons/CollabProject/ \
      user@your-vm-ip:/home/user/CollabProject/
```

---

### **Step 4: Setup PostgreSQL Database**

```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL shell:
CREATE DATABASE devcollab_db;
CREATE USER devcollab WITH PASSWORD 'devcollab123';
GRANT ALL PRIVILEGES ON DATABASE devcollab_db TO devcollab;

# Connect to database
\c devcollab_db

# Install pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

# Grant schema privileges
GRANT ALL ON SCHEMA public TO devcollab;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO devcollab;

# Exit
\q
```

---

### **Step 5: Install Backend Dependencies**

```bash
cd /home/user/CollabProject/backend

# Install Python packages
pip3 install --user -r requirements.txt

# OR use virtual environment (recommended):
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create storage directories
mkdir -p ../storage/documents
mkdir -p ../storage/temp_git

# Seed database with initial data
python3 seed_data.py
```

---

### **Step 6: Install Frontend Dependencies**

```bash
cd /home/user/CollabProject/frontend

# Install Node packages
npm install

# Build for production
npm run build
```

---

### **Step 7: Configure for Production**

#### **A. Update Backend Configuration**

Create `.env` file:
```bash
cd /home/user/CollabProject/backend

cat > .env << EOF
DATABASE_URL=postgresql://devcollab:devcollab123@localhost:5432/devcollab_db
SECRET_KEY=$(openssl rand -hex 32)
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=all-minilm
STORAGE_PATH=../storage
TEMP_GIT_PATH=../storage/temp_git
DOCUMENTS_PATH=../storage/documents
EOF
```

#### **B. Update CORS Configuration**

Edit `backend/app/main.py`:
```python
# Replace allow_origins=["*"] with:
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://your-vm-ip:5173",
        "http://your-domain.com",
        "https://your-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### **C. Update Frontend API URL**

Create `frontend/.env`:
```bash
cd /home/user/CollabProject/frontend

cat > .env << EOF
VITE_API_URL=http://your-vm-ip:8000
EOF
```

---

### **Step 8: Start Services**

#### **Option A: Using the Run Script**

```bash
cd /home/user/CollabProject

# Make scripts executable
chmod +x setup.sh run.sh

# Start all services
./run.sh
```

#### **Option B: Manual Start**

**Terminal 1 - Start Ollama:**
```bash
ollama serve
```

**Terminal 2 - Start Backend:**
```bash
cd /home/user/CollabProject/backend
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Terminal 3 - Start Frontend:**
```bash
cd /home/user/CollabProject/frontend
npm run dev -- --host 0.0.0.0 --port 5173
```

---

### **Step 9: Configure Firewall**

```bash
# Open required ports
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 8000/tcp  # Backend API
sudo ufw allow 5173/tcp  # Frontend (development)
sudo ufw enable
```

---

### **Step 10: Access the Application**

```
Frontend: http://your-vm-ip:5173
Backend API: http://your-vm-ip:8000
API Docs: http://your-vm-ip:8000/docs

Default Logins:
- Admin: admin / admin123
- Contributor: contributor_tcs / contributor123
- Viewer: viewer_tcs / viewer123
```

---

## **🐳 OPTION 2: Docker Deployment (Recommended for Production)**

**⚠️ Note:** Docker files don't exist yet. You need to create them first.

### **Create Dockerfile for Backend:**

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    git \
    tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Create storage directories
RUN mkdir -p /app/storage/documents /app/storage/temp_git

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### **Create Dockerfile for Frontend:**

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Build application
COPY . .
RUN npm run build

# Production image with Nginx
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### **Create docker-compose.yml:**

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: pgvector/pgvector:pg15
    environment:
      POSTGRES_DB: devcollab_db
      POSTGRES_USER: devcollab
      POSTGRES_PASSWORD: ${DB_PASSWORD:-devcollab123}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U devcollab"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://devcollab:${DB_PASSWORD:-devcollab123}@postgres:5432/devcollab_db
      SECRET_KEY: ${SECRET_KEY}
      OLLAMA_BASE_URL: http://host.docker.internal:11434
    volumes:
      - ./storage:/app/storage
    ports:
      - "8000:8000"
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
```

### **Deploy with Docker:**

```bash
# On VM:
cd /home/user/CollabProject

# Create .env file
cat > .env << EOF
DB_PASSWORD=your_secure_password_here
SECRET_KEY=$(openssl rand -hex 32)
EOF

# Build and start
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Seed database (one-time)
docker-compose exec backend python3 seed_data.py

# Access at:
# http://your-vm-ip
```

---

## **🔒 OPTION 3: Production Deployment with Nginx + Systemd**

### **Step 1: Install Nginx**

```bash
sudo apt install -y nginx
```

### **Step 2: Create Systemd Services**

#### **Backend Service:**

```bash
sudo nano /etc/systemd/system/devcollab-backend.service
```

```ini
[Unit]
Description=DevCollab Backend API
After=network.target postgresql.service

[Service]
Type=simple
User=your-user
WorkingDirectory=/home/user/CollabProject/backend
Environment="PATH=/home/user/.local/bin:/usr/bin"
ExecStart=/usr/bin/python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

#### **Frontend Service (Build Static Files):**

```bash
# Build frontend once
cd /home/user/CollabProject/frontend
npm run build

# Serve with Nginx (see Nginx config below)
```

#### **Ollama Service:**

```bash
sudo nano /etc/systemd/system/ollama.service
```

```ini
[Unit]
Description=Ollama AI Service
After=network.target

[Service]
Type=simple
User=your-user
ExecStart=/usr/bin/ollama serve
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

### **Step 3: Configure Nginx**

```bash
sudo nano /etc/nginx/sites-available/devcollab
```

```nginx
server {
    listen 80;
    server_name your-domain.com;  # Or VM IP

    # Frontend (static files)
    location / {
        root /home/user/CollabProject/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase timeout for long analysis jobs
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
    }

    # Static files (documents, if public)
    location /storage/ {
        alias /home/user/CollabProject/storage/;
        # Add authentication here if needed
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/devcollab /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### **Step 4: Start Services**

```bash
# Enable and start services
sudo systemctl enable devcollab-backend
sudo systemctl enable ollama
sudo systemctl enable nginx

sudo systemctl start ollama
sudo systemctl start devcollab-backend
sudo systemctl start nginx

# Check status
sudo systemctl status devcollab-backend
sudo systemctl status ollama
sudo systemctl status nginx

# View logs
sudo journalctl -u devcollab-backend -f
```

---

## **📦 QUICK DEPLOYMENT CHECKLIST**

### **On Source Machine (Your Current Mac):**

```bash
# 1. Create deployment package (exclude unnecessary files)
cd /Users/a473496/Desktop/Demos/TataSons/
tar -czf devcollab-deploy.tar.gz \
  --exclude='CollabProject/node_modules' \
  --exclude='CollabProject/__pycache__' \
  --exclude='CollabProject/*.log' \
  --exclude='CollabProject/storage' \
  --exclude='CollabProject/frontend/dist' \
  CollabProject/

# 2. Transfer to VM
scp devcollab-deploy.tar.gz user@vm-ip:/home/user/
```

### **On Target VM:**

```bash
# 1. Extract
cd /home/user/
tar -xzf devcollab-deploy.tar.gz
cd CollabProject

# 2. Run automated setup
chmod +x setup.sh
./setup.sh

# 3. Start application
chmod +x run.sh
./run.sh
```

---

## **🔐 PRODUCTION SECURITY CHECKLIST**

Before deploying to production, complete these security steps:

### **1. Change All Secrets:**

```bash
# Generate new SECRET_KEY
openssl rand -hex 32

# Create .env file
cat > backend/.env << EOF
DATABASE_URL=postgresql://devcollab:NEW_SECURE_PASSWORD@localhost:5432/devcollab_db
SECRET_KEY=YOUR_NEW_SECRET_KEY_HERE
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=all-minilm
STORAGE_PATH=../storage
TEMP_GIT_PATH=../storage/temp_git
DOCUMENTS_PATH=../storage/documents
EOF

# Secure the file
chmod 600 backend/.env
```

### **2. Update CORS Configuration:**

Edit `backend/app/main.py`:
```python
allow_origins=[
    "http://your-vm-ip",
    "http://your-domain.com",
    "https://your-domain.com"
],
allow_credentials=True,
```

### **3. Update Frontend API URL:**

Edit `frontend/.env`:
```bash
VITE_API_URL=http://your-vm-ip:8000
# Or for Nginx reverse proxy:
VITE_API_URL=http://your-domain.com/api
```

### **4. Change Default Passwords:**

```bash
# After deployment, login as admin and:
# 1. Change admin password
# 2. Change or delete default test users
# 3. Create new users with strong passwords
```

### **5. Configure Firewall:**

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

---

## **⚡ PERFORMANCE OPTIMIZATION**

### **1. Use Production WSGI Server:**

```bash
# Install gunicorn
pip3 install gunicorn

# Run backend with gunicorn
gunicorn app.main:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000 \
  --timeout 300 \
  --access-logfile /var/log/devcollab/access.log \
  --error-logfile /var/log/devcollab/error.log
```

### **2. Configure PostgreSQL for Production:**

```bash
sudo nano /etc/postgresql/14/main/postgresql.conf

# Adjust these settings based on your VM:
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
max_connections = 100
```

### **3. Enable Gzip Compression in Nginx:**

```nginx
# Add to nginx config
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;
```

---

## **📊 DEPLOYMENT CHECKLIST**

- [ ] **VM provisioned** (Ubuntu 20.04+, 4GB RAM, 20GB disk)
- [ ] **PostgreSQL installed** and running
- [ ] **Python 3.9+** installed
- [ ] **Node.js 18+** installed
- [ ] **Ollama installed** and model pulled
- [ ] **Git installed**
- [ ] **Application files** transferred
- [ ] **Database created** with pgvector extension
- [ ] **Database user** created with privileges
- [ ] **Python dependencies** installed
- [ ] **Frontend dependencies** installed
- [ ] **Database seeded** with initial data
- [ ] **.env file created** with new secrets
- [ ] **CORS configured** for production
- [ ] **Frontend API URL** updated
- [ ] **Firewall configured**
- [ ] **Services started**
- [ ] **Application accessible** via browser
- [ ] **Default passwords** changed
- [ ] **Backup strategy** configured

---

## **🔍 TROUBLESHOOTING**

### **Issue: "Connection refused" to database**

```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Check if database exists
psql -U postgres -l | grep devcollab_db

# Check user permissions
psql -U postgres devcollab_db -c "\du"
```

### **Issue: "Ollama not responding"**

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama
ollama serve &

# Check model is installed
ollama list
```

### **Issue: "Frontend can't connect to backend"**

```bash
# Check CORS settings in backend/app/main.py
# Check frontend/.env has correct VITE_API_URL
# Check firewall allows port 8000
sudo ufw status
```

---

## **📝 QUICK REFERENCE**

### **Start Application:**
```bash
cd /home/user/CollabProject
./run.sh
```

### **Stop Application:**
```bash
# Kill backend
pkill -f "uvicorn app.main:app"

# Kill frontend
pkill -f "vite"

# Or if using systemd:
sudo systemctl stop devcollab-backend
```

### **View Logs:**
```bash
# Backend logs
tail -f /home/user/CollabProject/backend.log

# Frontend logs
tail -f /home/user/CollabProject/frontend.log

# Or if using systemd:
sudo journalctl -u devcollab-backend -f
```

### **Backup Database:**
```bash
pg_dump -U devcollab devcollab_db > backup_$(date +%Y%m%d).sql
```

### **Backup Documents:**
```bash
tar -czf documents_backup_$(date +%Y%m%d).tar.gz storage/documents/
```

---

## **✅ SUMMARY**

**Simplest Deployment (30 minutes):**
1. Transfer files to VM
2. Run `./setup.sh`
3. Run `./run.sh`
4. Access at `http://vm-ip:5173`

**Production Deployment (2-3 hours):**
1. Set up prerequisites
2. Configure environment files
3. Set up systemd services
4. Configure Nginx reverse proxy
5. Secure with firewall
6. Enable SSL (Let's Encrypt)

**Docker Deployment (requires creating Dockerfiles first):**
1. Create Dockerfile (backend + frontend)
2. Create docker-compose.yml
3. Run `docker-compose up -d`

**The application is designed to be easily portable - all dependencies are standard and well-documented!** 🚀