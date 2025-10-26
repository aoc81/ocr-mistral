# Quick Start Guide

## Setup (5 minutes)

### Step 1: Environment Setup
Create a `.env` file in the root directory:
```
MISTRAL_API_KEY=your_api_key_here
```

### Step 2: Backend Setup
```bash
cd backend
pip install -r requirements.txt
cd app
python main.py
```

Backend runs on: `http://localhost:8000`

### Step 3: Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:3000`

## Using the Application

1. Open `http://localhost:3000` in your browser
2. Drag and drop or click to upload a PDF/image file
3. Click "Extract Text & Images"
4. View the results!

## Architecture

```
┌─────────────────┐
│   React App     │ (Frontend - Port 3000)
│   - Components  │
│   - Services    │
│   - Styles      │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────┐
│  FastAPI Server │ (Backend - Port 8000)
│  - /api/process │
│  - /api/health  │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│  Mistral OCR    │
│  API            │
└─────────────────┘
```

## Project Structure

```
mistral/
├── backend/              # FastAPI backend
│   ├── app/
│   │   └── main.py      # API endpoints
│   ├── requirements.txt
│   └── start_backend.bat
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── services/    # API service
│   │   ├── styles/      # CSS styles
│   │   ├── App.jsx     # Main app
│   │   └── main.jsx    # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── start_frontend.bat
├── main.py              # Old file (kept for reference)
├── README.md
└── QUICKSTART.md
```

## Key Features

✅ **Modern React Components**
- Reusable, maintainable code
- Component-based architecture
- CSS modules for styling

✅ **FastAPI Backend**
- Clean API-only implementation
- CORS support
- Proper error handling

✅ **User Experience**
- Drag and drop file upload
- Loading states
- Error messages
- Image modal viewer
- Beautiful markdown rendering

## Development

### Backend Development
- View API docs: `http://localhost:8000/docs`
- Hot reload enabled by default

### Frontend Development
- Vite for fast dev server
- Hot reload for instant feedback

## Production Build

Build frontend:
```bash
cd frontend
npm run build
```

Serve from `frontend/dist/` or integrate with backend static files.

