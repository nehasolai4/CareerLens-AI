
import fitz
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.dependencies import get_current_user

router = APIRouter(prefix="/resume", tags=["Resume"])

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # 1. Check file extension
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed."
        )

    # 2. Read the file while enforcing the size limit
    content = await file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size must not exceed 5 MB."
        )

    # 3. Check whether the file has a PDF signature
    if b"%PDF-" not in content[:1024]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is not a valid PDF."
        )

    # 4. Extract text using PyMuPDF
    try:
        document = fitz.open(stream=content, filetype="pdf")

        if document.is_encrypted:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password-protected PDFs are not supported."
            )

        if len(document) == 0 or len(document) > 30:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="PDF must contain between 1 and 30 pages."
            )

        extracted_text = "\n".join(
            page.get_text() for page in document
        )

        page_count = len(document)
        document.close()

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to read this PDF. Please upload a valid PDF."
        )

    # 5. Return extracted text
    return {
        "message": "Resume uploaded and processed successfully.",
        "user_id": current_user["sub"],
        "filename": file.filename,
        "page_count": page_count,
        "character_count": len(extracted_text),
        "extracted_text": extracted_text,
        "has_text": bool(extracted_text.strip())
    }
