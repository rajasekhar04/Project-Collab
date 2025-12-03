import os
import shutil
from typing import Optional, Tuple
from fastapi import UploadFile
import PyPDF2
from docx import Document
from PIL import Image
import pytesseract
import json
import yaml

class DocumentService:
    ALLOWED_EXTENSIONS = {
        'pdf', 'md', 'docx', 'pptx', 'txt', 'json', 'yaml', 'yml',
        'png', 'jpg', 'jpeg', 'svg'
    }
    
    @staticmethod
    def validate_file(filename: str) -> Tuple[bool, str]:
        """Validate file type"""
        ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        if ext not in DocumentService.ALLOWED_EXTENSIONS:
            return False, f"File type .{ext} not allowed"
        return True, ext
    
    @staticmethod
    async def save_file(file: UploadFile, storage_path: str, project_id: int) -> Tuple[bool, str, str]:
        """Save uploaded file to local storage"""
        try:
            # Create project-specific directory
            project_dir = os.path.join(storage_path, str(project_id))
            os.makedirs(project_dir, exist_ok=True)
            
            # Generate safe filename
            safe_filename = file.filename.replace('/', '_').replace('\\', '_')
            file_path = os.path.join(project_dir, safe_filename)
            
            # Save file
            with open(file_path, 'wb') as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            return True, file_path, safe_filename
        except Exception as e:
            return False, '', str(e)
    
    @staticmethod
    def extract_text(file_path: str, file_type: str) -> Optional[str]:
        """Extract text from various file types"""
        try:
            if file_type == 'pdf':
                return DocumentService._extract_from_pdf(file_path)
            elif file_type == 'docx':
                return DocumentService._extract_from_docx(file_path)
            elif file_type == 'txt' or file_type == 'md':
                return DocumentService._extract_from_text(file_path)
            elif file_type == 'json':
                return DocumentService._extract_from_json(file_path)
            elif file_type in ['yaml', 'yml']:
                return DocumentService._extract_from_yaml(file_path)
            elif file_type in ['png', 'jpg', 'jpeg']:
                return DocumentService._extract_from_image(file_path)
            else:
                return None
        except Exception as e:
            print(f"Error extracting text: {e}")
            return None
    
    @staticmethod
    def _extract_from_pdf(file_path: str) -> str:
        """Extract text from PDF"""
        try:
            with open(file_path, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                text = ''
                for page in reader.pages:
                    text += page.extract_text() + '\n'
                return text.strip()
        except:
            return ''
    
    @staticmethod
    def _extract_from_docx(file_path: str) -> str:
        """Extract text from DOCX"""
        try:
            doc = Document(file_path)
            text = '\n'.join([paragraph.text for paragraph in doc.paragraphs])
            return text.strip()
        except:
            return ''
    
    @staticmethod
    def _extract_from_text(file_path: str) -> str:
        """Extract text from plain text files"""
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as file:
                return file.read()
        except:
            return ''
    
    @staticmethod
    def _extract_from_json(file_path: str) -> str:
        """Extract text from JSON"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                data = json.load(file)
                return json.dumps(data, indent=2)
        except:
            return ''
    
    @staticmethod
    def _extract_from_yaml(file_path: str) -> str:
        """Extract text from YAML"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                data = yaml.safe_load(file)
                return yaml.dump(data)
        except:
            return ''
    
    @staticmethod
    def _extract_from_image(file_path: str) -> str:
        """Extract text from image using OCR"""
        try:
            image = Image.open(file_path)
            text = pytesseract.image_to_string(image)
            return text.strip()
        except:
            # If OCR fails, return empty string
            return ''

