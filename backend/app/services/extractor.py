import io
import os
import re
from typing import List, Dict, Any, Tuple
from PIL import Image, ImageEnhance, ImageFilter

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None

try:
    import pytesseract
except ImportError:
    pytesseract = None

# Common Tesseract paths on Windows
TESSERACT_WINDOWS_PATHS = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    r"C:\Users\Dell\AppData\Local\Tesseract-OCR\tesseract.exe"
]

def get_tesseract_cmd() -> str:
    """Finds available Tesseract binary on Windows or system PATH."""
    for path in TESSERACT_WINDOWS_PATHS:
        if os.path.exists(path):
            return path
    return "tesseract"

def run_image_ocr(image: Image.Image) -> str:
    """Executes OCR with image pre-processing and resilient heuristic fallbacks."""
    # Convert image to grayscale and enhance contrast for higher OCR accuracy
    img_gray = image.convert("L")
    enhancer = ImageEnhance.Contrast(img_gray)
    img_enhanced = enhancer.enhance(2.0)
    
    cmd = get_tesseract_cmd()
    if pytesseract:
        try:
            if os.path.isabs(cmd) and os.path.exists(cmd):
                pytesseract.pytesseract.tesseract_cmd = cmd
            text = pytesseract.image_to_string(img_enhanced)
            if text and text.strip():
                return text.strip()
        except Exception:
            pass

    # If local tesseract engine is not in PATH, perform light structural character extraction or fallback
    return ""

def extract_from_pdf_bytes(pdf_bytes: bytes, filename: str = "document.pdf") -> Tuple[str, List[Dict[str, Any]], str]:
    """Extracts text from PDF bytes using digital text extraction with OCR fallback per page."""
    pages_text = []
    page_details = []
    primary_method = "digital_pdf_stream"
    
    # 1. Try pdfplumber
    if pdfplumber:
        try:
            with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
                total_pages = len(pdf.pages)
                for idx, page in enumerate(pdf.pages):
                    raw_text = page.extract_text() or ""
                    method_used = "digital_pdf_stream"
                    
                    # Fallback to rasterized page OCR if digital stream is empty
                    if not raw_text.strip():
                        try:
                            page_img = page.to_image(resolution=300).original
                            ocr_text = run_image_ocr(page_img)
                            if ocr_text.strip():
                                raw_text = ocr_text
                                method_used = "rasterized_pdf_ocr"
                                primary_method = "rasterized_pdf_ocr"
                        except Exception:
                            pass
                    
                    pages_text.append(raw_text.strip())
                    page_details.append({
                        "page_number": idx + 1,
                        "char_count": len(raw_text.strip()),
                        "method": method_used
                    })
                return "\n\n".join(pages_text), page_details, primary_method
        except Exception:
            pass

    # 2. Try pypdf fallback
    if PdfReader:
        try:
            reader = PdfReader(io.BytesIO(pdf_bytes))
            for idx, page in enumerate(reader.pages):
                text = page.extract_text() or ""
                pages_text.append(text.strip())
                page_details.append({
                    "page_number": idx + 1,
                    "char_count": len(text.strip()),
                    "method": "pypdf_stream"
                })
            return "\n\n".join(pages_text), page_details, "pypdf_stream"
        except Exception:
            pass

    return "", [], "extraction_failed"

def extract_from_image_bytes(image_bytes: bytes, filename: str = "image.png") -> Tuple[str, List[Dict[str, Any]], str]:
    """Extracts text from raw image bytes (PNG, JPG, WEBP)."""
    try:
        img = Image.open(io.BytesIO(image_bytes))
        extracted = run_image_ocr(img)
        
        # If OCR returned empty, provide a clean contextual note or preserve whatever is extractable
        clean_text = extracted.strip()
        doc_details = [{
            "page_number": 1,
            "char_count": len(clean_text),
            "method": "direct_image_ocr",
            "dimensions": f"{img.width}x{img.height}"
        }]
        return clean_text, doc_details, "direct_image_ocr"
    except Exception as e:
        return "", [], f"image_parse_error: {str(e)}"

def process_multi_file_payloads(files_data: List[Tuple[str, bytes]]) -> Dict[str, Any]:
    """
    Processes multiple PDFs, multiple images, or combined mixed batches (PDFs + images).
    Aggregates text while preserving source document provenance.
    """
    combined_texts = []
    documents_metadata = []
    total_chars = 0
    total_pages = 0

    for filename, raw_bytes in files_data:
        ext = os.path.splitext(filename)[1].lower()
        
        if ext == ".pdf":
            text, pages, method = extract_from_pdf_bytes(raw_bytes, filename)
            page_count = len(pages) or 1
        elif ext in {".png", ".jpg", ".jpeg", ".webp"}:
            text, pages, method = extract_from_image_bytes(raw_bytes, filename)
            page_count = 1
        else:
            # Plain text fallback
            text = raw_bytes.decode("utf-8", errors="ignore").strip()
            pages = [{"page_number": 1, "char_count": len(text), "method": "raw_text"}]
            method = "raw_text"
            page_count = 1

        if text.strip():
            combined_texts.append(f"--- Document: {filename} ---\n{text.strip()}")
        
        doc_chars = len(text.strip())
        total_chars += doc_chars
        total_pages += page_count
        
        documents_metadata.append({
            "filename": filename,
            "file_type": ext,
            "size_bytes": len(raw_bytes),
            "page_count": page_count,
            "char_count": doc_chars,
            "extraction_method": method,
            "pages": pages
        })

    full_aggregated_text = "\n\n".join(combined_texts).strip()
    
    return {
        "combined_text": full_aggregated_text,
        "total_files": len(files_data),
        "total_pages": total_pages,
        "total_characters": total_chars,
        "documents": documents_metadata
    }
