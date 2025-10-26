from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests
import base64
import os
from dotenv import load_dotenv
import uvicorn

# Load environment variables from .env file
env_path = os.path.join(
    os.path.dirname(__file__), '..', '..', '.env'
)
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="Mistral OCR API")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173"
    ],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'webp'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB


def allowed_file(filename: str) -> bool:
    extension = filename.rsplit('.', 1)[1].lower()
    return '.' in filename and extension in ALLOWED_EXTENSIONS


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/api/process")
async def process_ocr(file: UploadFile = File(...)):
    try:
        # Get API key from environment
        api_key = os.getenv('MISTRAL_API_KEY')
        if not api_key:
            raise HTTPException(
                status_code=500,
                detail=(
                    'Mistral API key not configured. '
                    'Please set MISTRAL_API_KEY in .env file.'
                )
            )

        # Validate file
        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail='No file selected'
            )

        if not allowed_file(file.filename):
            raise HTTPException(
                status_code=400,
                detail='Invalid file type'
            )

        # Read file content
        file_content = await file.read()

        # Check file size
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail='File too large. Maximum size is 16MB'
            )

        # Encode to base64
        base64_data = base64.b64encode(file_content).decode('utf-8')

        # Determine file type
        extension = file.filename.rsplit('.', 1)[1].lower()

        mime_types = {
            'pdf': 'application/pdf',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'webp': 'image/webp'
        }

        mime_type = mime_types.get(extension)

        # Prepare document object
        if extension == 'pdf':
            document = {
                "type": "document_url",
                "document_url": f"data:{mime_type};base64,{base64_data}"
            }
        else:
            document = {
                "type": "image_url",
                "image_url": {
                    "url": f"data:{mime_type};base64,{base64_data}"
                }
            }

        # Call Mistral API with image extraction enabled
        url = "https://api.mistral.ai/v1/ocr"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}"
        }
        payload = {
            "model": "mistral-ocr-latest",
            "document": document,
            "include_image_base64": True,  # Enable image extraction
            "image_limit": 50  # Maximum images to extract
        }

        response = requests.post(
            url, headers=headers, json=payload, timeout=120
        )

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('message', 'API request failed')
            raise HTTPException(
                status_code=response.status_code,
                detail=f'API Error: {error_msg}'
            )

        return response.json()

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=str(e)
        ) from e


if __name__ == '__main__':
    print("\n🚀 Mistral OCR Backend (FastAPI)")
    print("=" * 50)
    print("Starting server on http://localhost:8000")
    print("=" * 50)
    uvicorn.run(app, host="0.0.0.0", port=8000)
