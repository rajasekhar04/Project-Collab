import os
import shutil
import tempfile
from git import Repo, GitCommandError
from typing import Dict, Optional, Tuple
import re

class GitService:
    @staticmethod
    def validate_git_url(git_url: str) -> Tuple[bool, str]:
        """Validate and identify git provider"""
        patterns = {
            'github': r'(https?://github\.com/|git@github\.com:)',
            'gitlab': r'(https?://gitlab\.com/|git@gitlab\.com:)',
            'bitbucket': r'(https?://bitbucket\.org/|git@bitbucket\.org:)',
        }
        
        for provider, pattern in patterns.items():
            if re.search(pattern, git_url):
                return True, provider
        
        # Generic git URL
        if git_url.startswith('https://') or git_url.startswith('git@'):
            return True, 'generic'
        
        return False, ''
    
    @staticmethod
    def clone_and_analyze(git_url: str, token: Optional[str] = None, temp_dir: Optional[str] = None) -> Dict:
        """Clone repository temporarily and analyze it"""
        if temp_dir is None:
            temp_dir = tempfile.mkdtemp()
        
        try:
            # Prepare URL with authentication if token provided
            auth_url = git_url
            if token and 'https://' in git_url:
                # Insert token into URL
                auth_url = git_url.replace('https://', f'https://{token}@')
            
            # Clone repository
            repo = Repo.clone_from(auth_url, temp_dir, depth=1)
            
            # Get latest commit info
            latest_commit = None
            commit_author = None
            commit_date = None
            commit_message = None
            try:
                commits = list(repo.iter_commits(max_count=1))
                if commits:
                    latest_commit = commits[0]
                    commit_author = latest_commit.author.name
                    commit_date = latest_commit.committed_datetime.isoformat()
                    commit_message = latest_commit.message.strip()
            except:
                pass
            
            # Get all unique contributors
            contributors = set()
            try:
                for commit in repo.iter_commits(max_count=50):
                    contributors.add(commit.author.name)
            except:
                pass
            
            # Analyze repository
            analysis = {
                'success': True,
                'branches': [ref.name for ref in repo.refs],
                'default_branch': repo.active_branch.name if repo.active_branch else 'main',
                'commit_count': len(list(repo.iter_commits(max_count=100))),
                'last_commit_author': commit_author,
                'last_commit_date': commit_date,
                'last_commit_message': commit_message,
                'contributors': list(contributors),
                'contributor_count': len(contributors),
                'file_count': 0,
                'languages': {},
                'structure': [],
                'readme_content': None,
                'has_license': False,
                'has_tests': False,
                'has_docs': False
            }
            
            # Count files and detect languages
            for root, dirs, files in os.walk(temp_dir):
                # Skip .git directory
                if '.git' in root:
                    continue
                
                # Check for special directories
                dir_name = os.path.basename(root)
                if dir_name.lower() in ['test', 'tests', '__tests__', 'spec']:
                    analysis['has_tests'] = True
                if dir_name.lower() in ['docs', 'documentation', 'doc']:
                    analysis['has_docs'] = True
                
                for file in files:
                    analysis['file_count'] += 1
                    file_lower = file.lower()
                    ext = os.path.splitext(file)[1]
                    
                    # Detect language
                    if ext:
                        analysis['languages'][ext] = analysis['languages'].get(ext, 0) + 1
                    
                    # Check for README (more thorough check)
                    if file_lower.startswith('readme') and not analysis.get('readme_content'):
                        readme_path = os.path.join(root, file)
                        try:
                            with open(readme_path, 'r', encoding='utf-8', errors='ignore') as f:
                                content = f.read()
                                if content and len(content.strip()) > 0:  # Only save non-empty README
                                    analysis['readme_content'] = content[:10000]  # Increased from 5000 to 10000
                                    print(f"✓ Found README: {file} ({len(content)} chars)")
                        except Exception as e:
                            print(f"✗ Error reading README {file}: {e}")
                            pass
                    
                    # Check for LICENSE
                    if file_lower.startswith('license') or file_lower.startswith('licence'):
                        analysis['has_license'] = True
            
            # Get directory structure (full tree, max 3 levels deep)
            analysis['folder_structure'] = GitService._build_directory_tree(temp_dir, max_depth=3)
            
            # Detect APIs and routes
            analysis['apis'] = GitService._detect_apis(temp_dir)
            
            # Detect microservices architecture
            analysis['microservices'] = GitService._detect_microservices(temp_dir)
            
            # Detect configuration files
            analysis['config_files'] = GitService._detect_config_files(temp_dir)
            
            # Old structure for backward compatibility
            try:
                items = os.listdir(temp_dir)
                analysis['structure'] = [item for item in items if not item.startswith('.')]
            except:
                pass
            
            # Final logging before return
            print(f"📊 Analysis complete for {git_url}:")
            print(f"   ✓ Files: {analysis.get('file_count', 0)}")
            print(f"   ✓ Folders: {len(analysis.get('folder_structure', {}))}")
            print(f"   ✓ README: {'YES (' + str(len(analysis.get('readme_content', ''))) + ' chars)' if analysis.get('readme_content') else 'NO'}")
            print(f"   ✓ APIs: {analysis.get('apis', {}).get('api_count', 0)}")
            
            return analysis
            
        except GitCommandError as e:
            return {
                'success': False,
                'error': f'Git error: {str(e)}'
            }
        except Exception as e:
            return {
                'success': False,
                'error': f'Error analyzing repository: {str(e)}'
            }
        finally:
            # Clean up temporary directory
            try:
                if os.path.exists(temp_dir):
                    shutil.rmtree(temp_dir)
            except:
                pass
    
    @staticmethod
    def clone_for_download(git_url: str, target_dir: str, token: Optional[str] = None) -> Dict:
        """Clone repository for download purposes (keeps the directory)"""
        try:
            # Prepare URL with authentication if token provided
            auth_url = git_url
            if token and 'https://' in git_url:
                # Insert token into URL
                auth_url = git_url.replace('https://', f'https://{token}@')
            
            # Clone repository (shallow clone for faster download)
            print(f"Cloning to {target_dir}...")
            repo = Repo.clone_from(auth_url, target_dir, depth=1)
            
            # Count files
            file_count = 0
            for root, dirs, files in os.walk(target_dir):
                if '.git' in root:
                    continue
                file_count += len(files)
            
            print(f"Clone successful: {file_count} files")
            
            return {
                'success': True,
                'file_count': file_count,
                'path': target_dir
            }
            
        except GitCommandError as e:
            error_msg = str(e)
            if 'authentication failed' in error_msg.lower():
                return {'success': False, 'error': 'Authentication failed - repository may be private'}
            elif 'not found' in error_msg.lower():
                return {'success': False, 'error': 'Repository not found'}
            else:
                return {'success': False, 'error': f'Git error: {error_msg}'}
        except Exception as e:
            return {'success': False, 'error': f'Error cloning repository: {str(e)}'}
    
    @staticmethod
    def _build_directory_tree(root_path: str, max_depth: int = 3, current_depth: int = 0) -> Dict:
        """Build a tree structure of directories"""
        if current_depth >= max_depth:
            return {}
        
        tree = {}
        try:
            items = os.listdir(root_path)
            for item in sorted(items):
                if item.startswith('.'):
                    continue
                item_path = os.path.join(root_path, item)
                if os.path.isdir(item_path):
                    # Skip common heavy directories
                    if item in ['node_modules', '__pycache__', '.git', 'venv', 'env', 'dist', 'build', 'target']:
                        tree[item] = {'type': 'folder', 'note': 'excluded'}
                    else:
                        subtree = GitService._build_directory_tree(item_path, max_depth, current_depth + 1)
                        tree[item] = {'type': 'folder', 'children': subtree} if subtree else {'type': 'folder'}
                else:
                    tree[item] = {'type': 'file'}
        except Exception as e:
            pass
        return tree
    
    @staticmethod
    def _detect_apis(root_path: str) -> Dict:
        """Detect API endpoints and routes"""
        apis = {
            'rest_endpoints': [],
            'graphql_schemas': [],
            'route_files': [],
            'api_count': 0
        }
        
        route_patterns = [
            (r'@app\.route\([\'"]([^\'"]+)', 'Flask'),
            (r'@router\.(get|post|put|delete|patch)\([\'"]([^\'"]+)', 'FastAPI'),
            (r'app\.(get|post|put|delete|patch)\([\'"]([^\'"]+)', 'Express'),
            (r'Route::(get|post|put|delete|patch)\([\'"]([^\'"]+)', 'Laravel'),
            (r'@(Get|Post|Put|Delete|Patch)Mapping\([\'"]([^\'"]+)', 'Spring'),
        ]
        
        try:
            for root, dirs, files in os.walk(root_path):
                if any(skip in root for skip in ['.git', 'node_modules', '__pycache__', 'venv']):
                    continue
                
                for file in files:
                    if file.endswith(('.py', '.js', '.ts', '.java', '.php', '.rb', '.go')):
                        file_path = os.path.join(root, file)
                        try:
                            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                                content = f.read()
                                for pattern, framework in route_patterns:
                                    import re
                                    matches = re.findall(pattern, content)
                                    if matches:
                                        apis['route_files'].append({
                                            'file': file,
                                            'framework': framework,
                                            'endpoints': len(matches)
                                        })
                                        apis['api_count'] += len(matches)
                                        for match in matches[:5]:  # Limit to 5 examples per file
                                            endpoint = match if isinstance(match, str) else match[-1]
                                            apis['rest_endpoints'].append(f"{endpoint} ({framework})")
                        except:
                            continue
                    
                    # Check for GraphQL
                    if file.endswith(('.graphql', '.gql')):
                        apis['graphql_schemas'].append(file)
        except:
            pass
        
        return apis
    
    @staticmethod
    def _detect_microservices(root_path: str) -> Dict:
        """Detect microservices architecture"""
        services = {
            'is_microservice': False,
            'services': [],
            'orchestration': None,
            'service_count': 0
        }
        
        try:
            # Check for docker-compose.yml
            docker_compose_path = os.path.join(root_path, 'docker-compose.yml')
            if os.path.exists(docker_compose_path):
                services['is_microservice'] = True
                services['orchestration'] = 'Docker Compose'
                # Parse docker-compose to find services
                with open(docker_compose_path, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read()
                    import re
                    service_names = re.findall(r'^\s{2}(\w+):', content, re.MULTILINE)
                    services['services'] = service_names[:10]  # Limit to 10
                    services['service_count'] = len(service_names)
            
            # Check for Kubernetes
            k8s_dir = os.path.join(root_path, 'k8s')
            if os.path.exists(k8s_dir) or os.path.exists(os.path.join(root_path, 'kubernetes')):
                services['is_microservice'] = True
                services['orchestration'] = 'Kubernetes'
            
            # Check for service directories
            services_dir = os.path.join(root_path, 'services')
            if os.path.exists(services_dir):
                services['is_microservice'] = True
                try:
                    service_folders = [d for d in os.listdir(services_dir) if os.path.isdir(os.path.join(services_dir, d))]
                    services['services'].extend(service_folders[:10])
                    services['service_count'] = max(services['service_count'], len(service_folders))
                except:
                    pass
        except:
            pass
        
        return services
    
    @staticmethod
    def _detect_config_files(root_path: str) -> Dict:
        """Detect important configuration files"""
        configs = {
            'package_managers': [],
            'ci_cd': [],
            'containers': [],
            'frameworks': []
        }
        
        config_files = {
            'package.json': 'npm/Node.js',
            'requirements.txt': 'pip/Python',
            'Pipfile': 'pipenv/Python',
            'pom.xml': 'Maven/Java',
            'build.gradle': 'Gradle/Java',
            'Gemfile': 'Bundler/Ruby',
            'composer.json': 'Composer/PHP',
            'go.mod': 'Go Modules',
            'Cargo.toml': 'Cargo/Rust',
            '.github/workflows': 'GitHub Actions',
            '.gitlab-ci.yml': 'GitLab CI',
            'Jenkinsfile': 'Jenkins',
            '.travis.yml': 'Travis CI',
            'Dockerfile': 'Docker',
            'docker-compose.yml': 'Docker Compose',
            'next.config.js': 'Next.js',
            'nuxt.config.js': 'Nuxt.js',
            'angular.json': 'Angular',
            'vue.config.js': 'Vue.js'
        }
        
        try:
            for config_file, description in config_files.items():
                file_path = os.path.join(root_path, config_file)
                if os.path.exists(file_path):
                    if 'workflows' in config_file or '.yml' in config_file or 'Jenkinsfile' in config_file:
                        configs['ci_cd'].append(description)
                    elif 'Docker' in description:
                        configs['containers'].append(description)
                    elif 'config' in config_file:
                        configs['frameworks'].append(description)
                    else:
                        configs['package_managers'].append(description)
        except:
            pass
        
        return configs
    
    @staticmethod
    def test_repository_access(git_url: str, token: Optional[str] = None) -> Tuple[bool, str]:
        """Test if we can access the repository"""
        temp_dir = tempfile.mkdtemp()
        try:
            auth_url = git_url
            if token and 'https://' in git_url:
                auth_url = git_url.replace('https://', f'https://{token}@')
            
            # Try to do a minimal clone
            Repo.clone_from(auth_url, temp_dir, depth=1, single_branch=True)
            return True, "Access successful"
        except GitCommandError as e:
            if 'authentication failed' in str(e).lower():
                return False, "Authentication failed"
            elif 'not found' in str(e).lower():
                return False, "Repository not found"
            else:
                return False, f"Git error: {str(e)}"
        except Exception as e:
            return False, f"Error: {str(e)}"
        finally:
            try:
                if os.path.exists(temp_dir):
                    shutil.rmtree(temp_dir)
            except:
                pass

