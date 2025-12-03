import httpx
from typing import List, Optional, Dict
from app.core.config import settings
import json

class AIService:
    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.model = settings.OLLAMA_MODEL
    
    async def generate_embedding(self, text: str) -> Optional[List[float]]:
        """Generate embedding using Ollama"""
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self.base_url}/api/embeddings",
                    json={
                        "model": self.model,
                        "prompt": text[:8000]  # Limit text length
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    embedding = data.get('embedding', [])
                    
                    # Pad or truncate to 384 dimensions
                    if len(embedding) < 384:
                        embedding.extend([0.0] * (384 - len(embedding)))
                    elif len(embedding) > 384:
                        embedding = embedding[:384]
                    
                    return embedding
                else:
                    print(f"Ollama embedding error: {response.status_code}")
                    return None
        except Exception as e:
            print(f"Error generating embedding: {e}")
            return None
    
    async def generate_summary(self, text: str, context: str = "code repository") -> Optional[str]:
        """Generate AI summary using Ollama"""
        try:
            prompt = f"""Analyze the following {context} and provide a concise summary (3-5 sentences) highlighting:
1. Main purpose and functionality
2. Key technologies and components
3. Notable features or patterns

Content:
{text[:4000]}

Summary:"""
            
            async with httpx.AsyncClient(timeout=90.0) as client:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "stream": False
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return data.get('response', '').strip()
                else:
                    print(f"Ollama summary error: {response.status_code}")
                    return None
        except Exception as e:
            print(f"Error generating summary: {e}")
            return None
    
    async def generate_formatted_insights(self, text: str, filename: str) -> Optional[str]:
        """Generate well-formatted AI insights with bullets and structure"""
        try:
            prompt = f"""Analyze this document '{filename}' and provide detailed insights in a well-structured, professional format.

Use EXACTLY this structure:

**📋 Document Overview:**
Write a clear 2-3 sentence summary of what this document covers and its purpose.

**💡 Key Highlights:**
• First major point or finding (be specific and detailed)
• Second major point or finding (be specific and detailed)
• Third major point or finding (be specific and detailed)
• Fourth major point or finding (if applicable)
• Fifth major point or finding (if applicable)

**🔍 Important Details:**
1. **First Critical Detail** – Detailed explanation with context
2. **Second Critical Detail** – Detailed explanation with context  
3. **Third Critical Detail** – Detailed explanation with context
4. **Fourth Critical Detail** – (if applicable)

**✅ Recommendations & Next Steps:**
• Concrete action item or recommendation based on the content
• Additional suggestion or best practice
• Any warnings or considerations
• Follow-up actions or related areas to investigate

**📊 Summary:**
One final sentence summarizing the document's value and main takeaway.

Document content to analyze:
{text[:6000]}

Provide the complete structured analysis following the exact format above:"""
            
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "stream": False
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    insights = data.get('response', '').strip()
                    # Ensure proper formatting
                    return self._format_insights(insights)
                else:
                    print(f"Ollama insights error: {response.status_code}")
                    return None
        except Exception as e:
            print(f"Error generating insights: {e}")
            return None
    
    def _format_insights(self, text: str) -> str:
        """Ensure insights are well-formatted"""
        # Add proper line breaks and spacing
        lines = text.split('\n')
        formatted_lines = []
        
        for line in lines:
            line = line.strip()
            if line:
                # Add extra spacing after headers
                if line.startswith('**') or line.startswith('#'):
                    if formatted_lines:
                        formatted_lines.append('')
                    formatted_lines.append(line)
                    formatted_lines.append('')
                else:
                    formatted_lines.append(line)
        
        return '\n'.join(formatted_lines)
    
    async def analyze_project(self, analysis_data: Dict) -> Dict:
        """Analyze project data and generate structured repository analysis"""
        try:
            # Build structured prompt for consistent formatting
            languages_list = ', '.join([f"{ext} ({count})" for ext, count in analysis_data.get('languages', {}).items()][:8])
            apis_frameworks = ', '.join(analysis_data.get('apis', {}).get('frameworks', {}).keys()) or "None detected"
            microservices = analysis_data.get('microservices', {})
            ms_type = microservices.get('type', 'None') if microservices.get('detected') else 'None detected'
            ms_services = ', '.join(microservices.get('services', [])[:5]) or 'N/A'
            
            # Get config files summary
            config_files = analysis_data.get('config_files', {})
            backend_deps = ', '.join(config_files.get('Package Managers', [])[:3]) or 'Not detected'
            frontend_deps = ', '.join([tool for tool in config_files.get('Frameworks', []) if 'React' in tool or 'Vue' in tool or 'Angular' in tool][:2]) or 'Not detected'
            
            # Build README summary
            readme = analysis_data.get('readme_content', '')[:800] if analysis_data.get('readme_content') else 'README not found'
            
            # Always use structured fallback for consistency
            summary = self._generate_fallback_summary(analysis_data)
            
            # Generate embedding from project data
            embedding_text = f"Repository with {analysis_data.get('file_count', 0)} files, languages: {languages_list}, frameworks: {apis_frameworks}"
            embedding = await self.generate_embedding(embedding_text)
            
            return {
                'summary': summary,
                'embedding': embedding,
                'success': True
            }
        except Exception as e:
            print(f"Error analyzing project: {e}")
            # Return fallback summary
            return {
                'summary': self._generate_fallback_summary(analysis_data),
                'embedding': None,
                'success': False,
                'error': str(e)
            }
    
    def _generate_fallback_summary(self, analysis_data: Dict) -> str:
        """Generate a structured summary with comprehensive metadata"""
        languages = ', '.join([f"{ext} ({count})" for ext, count in analysis_data.get('languages', {}).items()][:8])
        
        # API frameworks
        apis_dict = analysis_data.get('apis', {})
        apis_frameworks = ', '.join(apis_dict.get('frameworks', {}).keys()) if apis_dict.get('frameworks') else "None detected"
        
        # Microservices
        microservices = analysis_data.get('microservices', {})
        ms_type = microservices.get('type', 'None') if microservices.get('detected') else "None detected"
        ms_services = microservices.get('services', [])
        ms_service_list = ', '.join(ms_services[:5]) if ms_services else "N/A"
        
        # Config files
        config_files = analysis_data.get('config_files', {})
        backend_deps = ', '.join(config_files.get('Package Managers', [])[:3]) if config_files.get('Package Managers') else "Not detected"
        ci_cd_tools = ', '.join(config_files.get('CI/CD', [])[:3]) if config_files.get('CI/CD') else "Not detected"
        frameworks = ', '.join(config_files.get('Frameworks', [])[:4]) if config_files.get('Frameworks') else "Not detected"
        
        # Folder structure summary
        folder_structure = analysis_data.get('folder_structure', {})
        top_dirs = ', '.join(list(folder_structure.keys())[:8]) if folder_structure else "Not available"
        
        return f"""## 1. Repository Metadata
This repository contains {analysis_data.get('file_count', 0)} files across {len(analysis_data.get('languages', {}))} programming languages, with contributions from {analysis_data.get('contributor_count', 0)} developers and {analysis_data.get('commit_count', 0)} commits.

• **Total Files:** {analysis_data.get('file_count', 0)}
• **Contributors:** {analysis_data.get('contributor_count', 0)} developers
• **Commits:** {analysis_data.get('commit_count', 0)} total commits
• **Branches:** {len(analysis_data.get('branches', []))} branches
• **Primary Languages:** {languages if languages else "Not detected"}
• **License:** {"✓ Yes" if analysis_data.get('has_license') else "✗ Not found"}
• **Tests:** {"✓ Yes" if analysis_data.get('has_tests') else "✗ Not detected"}
• **Documentation:** {"✓ Yes" if analysis_data.get('has_docs') else "✗ Not detected"}

## a. Folder Structure
The repository is organized with the following top-level directories: {top_dirs}. The project follows a {"modular" if folder_structure else "standard"} structure with clear separation of concerns.

**Key Directories:**
{self._format_folder_highlights(folder_structure)}

## b. Microservices Overview
**Architecture Type:** {ms_type}

{f"This repository uses a microservices architecture with {len(ms_services)} services: {ms_service_list}." if microservices.get('detected') else "This repository does not use a microservices architecture. It appears to be a monolithic or modular application."}

## c. API Inventory
**Detected Frameworks:** {apis_frameworks}

{f"The repository implements APIs using {apis_frameworks} framework(s) with {apis_dict.get('api_count', 0)} endpoints detected." if apis_dict.get('frameworks') else "No API framework patterns were detected in the codebase."}

{self._format_api_details(apis_dict)}

## d. Key Documents
{self._format_key_documents(analysis_data)}

## e. Dependencies Summary
**Package Managers:** {backend_deps}
**CI/CD Tools:** {ci_cd_tools}
**Frameworks:** {frameworks}

The project uses {backend_deps} for dependency management{f" and {ci_cd_tools} for continuous integration" if ci_cd_tools != "Not detected" else ""}. The technology stack includes {frameworks if frameworks != "Not detected" else "standard frameworks and libraries"}."""
    
    def _format_folder_highlights(self, folder_structure: Dict) -> str:
        """Format key folder highlights"""
        if not folder_structure:
            return "• Structure details not available"
        
        highlights = []
        key_dirs = {
            'src': 'Source code directory',
            'app': 'Application code',
            'backend': 'Backend services',
            'frontend': 'Frontend application',
            'api': 'API implementation',
            'tests': 'Test suites',
            'docs': 'Documentation',
            'config': 'Configuration files',
            'scripts': 'Utility scripts'
        }
        
        for dir_name, description in key_dirs.items():
            if dir_name in folder_structure:
                highlights.append(f"• **{dir_name}/** - {description}")
        
        return '\n'.join(highlights[:6]) if highlights else "• Standard project structure"
    
    def _format_api_details(self, apis_dict: Dict) -> str:
        """Format API endpoint details"""
        if not apis_dict.get('frameworks'):
            return ""
        
        endpoints = apis_dict.get('endpoints', [])[:5]
        if endpoints:
            return "\n**Sample Endpoints:**\n" + '\n'.join([f"• {endpoint}" for endpoint in endpoints])
        return ""
    
    def _format_key_documents(self, analysis_data: Dict) -> str:
        """Format key documents section"""
        docs = []
        
        if analysis_data.get('readme_content'):
            docs.append("• **README.md** - Project overview and setup instructions")
        if analysis_data.get('has_license'):
            docs.append("• **LICENSE** - Open source license information")
        if analysis_data.get('has_docs'):
            docs.append("• **Documentation/** - Comprehensive project documentation")
        
        # Check for common doc files in config
        config_files = analysis_data.get('config_files', {})
        if config_files:
            docs.append("• **Configuration Files** - Build and deployment configurations")
        
        if not docs:
            docs.append("• Standard documentation files expected in a typical repository")
        
        return '\n'.join(docs)
    
    async def analyze_document(self, text: str, filename: str) -> Dict:
        """Analyze document and generate summary, insights, and embedding"""
        try:
            # Generate summary
            summary = await self.generate_summary(text, f"document '{filename}'")
            
            # Generate formatted insights
            insights = await self.generate_formatted_insights(text, filename)
            
            # Generate embedding
            embedding = await self.generate_embedding(text[:8000])
            
            return {
                'summary': summary,
                'insights': insights,
                'embedding': embedding,
                'success': True
            }
        except Exception as e:
            print(f"Error analyzing document: {e}")
            return {
                'summary': None,
                'insights': None,
                'embedding': None,
                'success': False,
                'error': str(e)
            }
    
    async def semantic_search_query(self, query: str) -> Optional[List[float]]:
        """Convert search query to embedding"""
        return await self.generate_embedding(query)

# Singleton instance
ai_service = AIService()

