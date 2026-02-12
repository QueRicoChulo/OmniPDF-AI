import os
import subprocess
from celery import Celery
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import Column, Integer, String, Text

# Celery Setup
BROKER_URL = os.getenv("BROKER_URL", "redis://redis:6379/0")
celery_app = Celery('tasks', broker=BROKER_URL, backend=BROKER_URL)

# Database Setup (Mirroring main.py for simplicity)
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@db:5432/omnipdf")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True)
    status = Column(String)
    extracted_text = Column(Text)

@celery_app.task
def process_pdf_task(doc_id, file_path):
    db = SessionLocal()
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        db.close()
        return

    try:
        doc.status = "processing"
        db.commit()

        # Run OCRmyPDF
        output_path = f"{file_path}_ocr.pdf"
        # Using --force-ocr to ensure text is extracted even if some exists
        subprocess.run(
            ["ocrmypdf", "--force-ocr", "--sidecar", f"{file_path}.txt", file_path, output_path],
            check=True
        )

        # Read extracted text
        with open(f"{file_path}.txt", "r") as f:
            text = f.read()

        doc.extracted_text = text
        doc.status = "completed"
    except Exception as e:
        print(f"Error processing {doc_id}: {e}")
        doc.status = "failed"
    finally:
        db.commit()
        db.close()
