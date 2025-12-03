import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, engine
from app.models.models import (
    Base, User, Company, Domain, Technology, Methodology, 
    Category, TechStack, UserRole
)
from app.core.security import get_password_hash

def seed_database():
    """Seed the database with initial data"""
    db = SessionLocal()
    
    try:
        print("🌱 Seeding database...")
        
        # Create companies
        print("\n📦 Creating companies...")
        companies = [
            Company(name="Tata Consultancy Services", description="Leading IT services company"),
            Company(name="Tata Motors", description="Automotive manufacturing company"),
            Company(name="Tata Steel", description="Steel manufacturing company"),
        ]
        
        for company in companies:
            existing = db.query(Company).filter(Company.name == company.name).first()
            if not existing:
                db.add(company)
                print(f"   ✓ Created company: {company.name}")
        
        db.commit()
        
        # Get companies
        tcs = db.query(Company).filter(Company.name == "Tata Consultancy Services").first()
        tata_motors = db.query(Company).filter(Company.name == "Tata Motors").first()
        tata_steel = db.query(Company).filter(Company.name == "Tata Steel").first()
        
        # Create test users
        print("\n👥 Creating test users...")
        users = [
            # Admin users
            {
                "username": "admin",
                "email": "admin@tata.com",
                "full_name": "System Administrator",
                "password": "admin123",
                "role": UserRole.ADMIN,
                "company_id": tcs.id
            },
            {
                "username": "admin_tcs",
                "email": "admin@tcs.com",
                "full_name": "TCS Admin",
                "password": "admin123",
                "role": UserRole.ADMIN,
                "company_id": tcs.id
            },
            # Contributor users
            {
                "username": "contributor_tcs",
                "email": "contributor@tcs.com",
                "full_name": "John Developer",
                "password": "contributor123",
                "role": UserRole.CONTRIBUTOR,
                "company_id": tcs.id
            },
            {
                "username": "contributor_motors",
                "email": "contributor@tatamotors.com",
                "full_name": "Sarah Engineer",
                "password": "contributor123",
                "role": UserRole.CONTRIBUTOR,
                "company_id": tata_motors.id
            },
            {
                "username": "contributor_steel",
                "email": "contributor@tatasteel.com",
                "full_name": "Michael Coder",
                "password": "contributor123",
                "role": UserRole.CONTRIBUTOR,
                "company_id": tata_steel.id
            },
            # Viewer users
            {
                "username": "viewer_tcs",
                "email": "viewer@tcs.com",
                "full_name": "Alice Viewer",
                "password": "viewer123",
                "role": UserRole.VIEWER,
                "company_id": tcs.id
            },
            {
                "username": "viewer_motors",
                "email": "viewer@tatamotors.com",
                "full_name": "Bob Observer",
                "password": "viewer123",
                "role": UserRole.VIEWER,
                "company_id": tata_motors.id
            },
            {
                "username": "viewer_steel",
                "email": "viewer@tatasteel.com",
                "full_name": "Carol Reader",
                "password": "viewer123",
                "role": UserRole.VIEWER,
                "company_id": tata_steel.id
            },
        ]
        
        for user_data in users:
            existing = db.query(User).filter(User.username == user_data["username"]).first()
            if not existing:
                user = User(
                    username=user_data["username"],
                    email=user_data["email"],
                    full_name=user_data["full_name"],
                    hashed_password=get_password_hash(user_data["password"]),
                    role=user_data["role"],
                    company_id=user_data["company_id"]
                )
                db.add(user)
                print(f"   ✓ Created {user_data['role'].value}: {user_data['username']} (password: {user_data['password']})")
        
        db.commit()
        
        # Create domains
        print("\n🏢 Creating domains...")
        domains = [
            Domain(name="Healthcare", description="Healthcare and medical systems"),
            Domain(name="Fintech", description="Financial technology solutions"),
            Domain(name="E-commerce", description="Online retail and marketplace"),
            Domain(name="Automotive", description="Automotive and transportation"),
            Domain(name="Manufacturing", description="Industrial manufacturing systems"),
            Domain(name="Enterprise Software", description="Business enterprise applications"),
        ]
        
        for domain in domains:
            existing = db.query(Domain).filter(Domain.name == domain.name).first()
            if not existing:
                db.add(domain)
                print(f"   ✓ Created domain: {domain.name}")
        
        db.commit()
        
        # Create technologies
        print("\n💻 Creating technologies...")
        technologies = [
            Technology(name="Computer Vision", description="Image and video processing"),
            Technology(name="Natural Language Processing", description="Text analysis and understanding"),
            Technology(name="Distributed Systems", description="Scalable distributed architectures"),
            Technology(name="Frontend Development", description="User interface development"),
            Technology(name="Backend Development", description="Server-side development"),
            Technology(name="Mobile Development", description="Mobile app development"),
            Technology(name="Data Engineering", description="Data pipeline and processing"),
            Technology(name="Machine Learning", description="ML model development"),
        ]
        
        for tech in technologies:
            existing = db.query(Technology).filter(Technology.name == tech.name).first()
            if not existing:
                db.add(tech)
                print(f"   ✓ Created technology: {tech.name}")
        
        db.commit()
        
        # Create methodologies
        print("\n🔧 Creating methodologies...")
        methodologies = [
            Methodology(name="Anomaly Detection", description="Detecting unusual patterns"),
            Methodology(name="Predictive Analytics", description="Forecasting future trends"),
            Methodology(name="Microservices", description="Microservices architecture"),
            Methodology(name="Serverless", description="Serverless computing"),
            Methodology(name="Event-Driven", description="Event-driven architecture"),
            Methodology(name="RESTful API", description="REST API design"),
            Methodology(name="GraphQL", description="GraphQL API implementation"),
            Methodology(name="Real-time Processing", description="Stream processing"),
        ]
        
        for method in methodologies:
            existing = db.query(Methodology).filter(Methodology.name == method.name).first()
            if not existing:
                db.add(method)
                print(f"   ✓ Created methodology: {method.name}")
        
        db.commit()
        
        # Create categories
        print("\n📁 Creating categories...")
        categories = [
            Category(name="Microservice", description="Microservice component"),
            Category(name="ML Model", description="Machine learning model"),
            Category(name="ETL Job", description="Extract, Transform, Load pipeline"),
            Category(name="API Specification", description="API documentation"),
            Category(name="Web Application", description="Web-based application"),
            Category(name="Mobile App", description="Mobile application"),
            Category(name="Data Pipeline", description="Data processing pipeline"),
            Category(name="Dashboard", description="Analytics dashboard"),
            Category(name="Library", description="Reusable library"),
            Category(name="Framework", description="Application framework"),
        ]
        
        for category in categories:
            existing = db.query(Category).filter(Category.name == category.name).first()
            if not existing:
                db.add(category)
                print(f"   ✓ Created category: {category.name}")
        
        db.commit()
        
        # Create tech stacks
        print("\n🛠️  Creating tech stacks...")
        tech_stacks = [
            TechStack(name="Python", description="Python programming language"),
            TechStack(name="React", description="React JavaScript library"),
            TechStack(name="Node.js", description="Node.js runtime"),
            TechStack(name="TypeScript", description="TypeScript language"),
            TechStack(name="FastAPI", description="FastAPI framework"),
            TechStack(name="Django", description="Django framework"),
            TechStack(name="PostgreSQL", description="PostgreSQL database"),
            TechStack(name="MongoDB", description="MongoDB database"),
            TechStack(name="Redis", description="Redis cache"),
            TechStack(name="Kubernetes", description="Kubernetes orchestration"),
            TechStack(name="Docker", description="Docker containers"),
            TechStack(name="AWS", description="Amazon Web Services"),
            TechStack(name="TensorFlow", description="TensorFlow ML framework"),
            TechStack(name="PyTorch", description="PyTorch ML framework"),
        ]
        
        for stack in tech_stacks:
            existing = db.query(TechStack).filter(TechStack.name == stack.name).first()
            if not existing:
                db.add(stack)
                print(f"   ✓ Created tech stack: {stack.name}")
        
        db.commit()
        
        print("\n✅ Database seeded successfully!")
        print("\n📝 Test Login Credentials:")
        print("\n   Admin:")
        print("   - Username: admin, Password: admin123")
        print("   - Username: admin_tcs, Password: admin123")
        print("\n   Contributors:")
        print("   - Username: contributor_tcs, Password: contributor123")
        print("   - Username: contributor_motors, Password: contributor123")
        print("   - Username: contributor_steel, Password: contributor123")
        print("\n   Viewers:")
        print("   - Username: viewer_tcs, Password: viewer123")
        print("   - Username: viewer_motors, Password: viewer123")
        print("   - Username: viewer_steel, Password: viewer123")
        
    except Exception as e:
        print(f"\n❌ Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    # Enable pgvector extension
    from sqlalchemy import text
    with engine.connect() as conn:
        try:
            conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
            conn.commit()
            print("✓ pgvector extension enabled")
        except Exception as e:
            print(f"Note: Could not enable pgvector extension: {e}")
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    print("✓ Database tables created")
    
    # Seed data
    seed_database()

