import os
import shutil
import logging
import re
from typing import Optional
from datetime import datetime

import ocrmypdf
from pypdf import PdfReader
import google.generativeai as genai
from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException, Depends
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.orm import sessionmaker, declarative_base, Session

# --- Configuration & Logging ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Environment Variables
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@db:5432/omnipdf")
API_KEY = os.getenv("API_KEY")

# Configure Gemini
if not API_KEY:
    logger.warning("API_KEY not found. AI features will fail.")
else:
    genai.configure(api_key=API_KEY)

# --- Database Setup ---
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    upload_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="pending")  # pending, processing, completed, failed
    
    # Text Data
    raw_ocr_text = Column(Text, nullable=True)
    clean_text = Column(Text, nullable=True)
    
    # AI Analysis
    gemini_summary = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)

# Initialize Tables (Script Snippet)
Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Core Logic Functions ---

def clean_text_content(text: str) -> str:
    """Normalizes whitespace and strips noise."""
    if not text:
        return ""
    # Replace multiple newlines/spaces with single space
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extracts text from a PDF file using pypdf."""
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            content = page.extract_text()
            if content:
                text += content + "\n"
        return text
    except Exception as e:
        logger.error(f"Text extraction failed: {e}")
        return ""

def process_document_task(doc_id: int, file_path: str):
    """
    Background task to perform OCR, cleaning, and AI analysis.
    """
    db = SessionLocal()
    doc = db.query(Document).filter(Document.id == doc_id).first()
    
    if not doc:
        logger.error(f"Document {doc_id} not found in background task.")
        return

    try:
        doc.status = "processing"
        db.commit()
        
        output_path = f"{file_path}_processed.pdf"
        
        # 1. OCR Pipeline (ocrmypdf)
        # --skip-text: keeps existing text if present (detection)
        # --redo-ocr: forces OCR if extraction fails checks
        logger.info(f"Starting OCR for doc {doc_id}")
        try:
            ocrmypdf.ocr(
                file_path,
                output_path,
                skip_text=True,  # Detects if searchable
                deskew=True,
                force_ocr=False,
                progress_bar=False
            )
        except ocrmypdf.exceptions.PriorOcrFoundError:
            logger.info("PDF already contains text. Skipping OCR.")
            shutil.copy(file_path, output_path)
        except Exception as ocr_err:
            logger.error(f"OCR failed: {ocr_err}")
            raise Exception("Corrupt PDF or OCR failure")

        # 2. Extract Text
        raw_text = extract_text_from_pdf(output_path)
        doc.raw_ocr_text = raw_text
        
        # 3. Clean Text
        cleaned = clean_text_content(raw_text)
        doc.clean_text = cleaned
        
        # 4. Gemini Analysis
        if cleaned and API_KEY:
            try:
                # Using gemini-3-pro-preview for complex extraction tasks
                model = genai.GenerativeModel('gemini-3-pro-preview')
                prompt = (
                    "Analyze the following text from a document. "
                    "Extract legal case numbers, parties involved, and provide a 5-bullet summary.\n\n"
                    f"Text: {cleaned[:30000]}" # Limit context window just in case
                )
                response = model.generate_content(prompt)
                doc.gemini_summary = response.text
            except Exception as ai_err:
                logger.error(f"AI Analysis failed: {ai_err}")
                doc.gemini_summary = "AI Analysis failed due to API Error."
        
        doc.status = "completed"
        
        # Cleanup temp files
        if os.path.exists(output_path):
            os.remove(output_path)
            
    except Exception as e:
        logger.error(f"Processing failed for doc {doc_id}: {e}")
        doc.status = "failed"
        doc.error_message = str(e)
    finally:
        db.commit()
        db.close()
        # Clean up original upload to save space? 
        # For now, we keep it as per requirements imply storage.

# --- FastAPI App ---
app = FastAPI(title="OmniPDF OCR Microservice")

@app.get("/")
def read_root():
    return {"status": "OmniPDF Backend Running", "service": "OCR & AI"}

@app.post("/process-pdf")
async def process_pdf(
    file: UploadFile = File(...), 
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db)
):
    """
    Uploads a PDF, creates a DB record, and triggers background processing.
    """
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF supported.")

    try:
        # Ensure uploads directory exists
        upload_dir = "/app/uploads"
        os.makedirs(upload_dir, exist_ok=True)
        
        file_location = f"{upload_dir}/{file.filename}"
        
        # Save File
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(file.file, file_object)

        # Create Database Record
        doc = Document(filename=file.filename, status="pending")
        db.add(doc)
        db.commit()
        db.refresh(doc)

        # Trigger Background Task
        background_tasks.add_task(process_document_task, doc.id, file_location)

        return {
            "id": doc.id, 
            "status": "queued", 
            "filename": file.filename,
            "message": "Document accepted for background processing."
        }
        
    except Exception as e:
        logger.error(f"Upload failed: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error during upload.")

@app.get("/documents/{doc_id}")
def get_document(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc
