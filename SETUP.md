# Setup Guide

## Prerequisites

- Python 3.8+ installed
- Node.js 16+ and npm installed

## Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
python main.py
```

Backend will run on `http://localhost:8000`

### 2. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:3000`

## Testing the Application

1. Open `http://localhost:3000` in your browser
2. Click on one of the login options
3. Use demo credentials:
   - Personal: `personal1` / `pass123`
   - Hospital: `hospital1` / `hosp123`
   - Dream: `dream1` / `dream123`

## Features to Test

### Personal Dashboard
- Live Monitoring: Start monitoring, view real-time EEG waveform, sleep stages, and disorders
- Recorded EEG: Upload a file (any file format works for demo), analyze, and download PDF report

### Hospital Dashboard
- Live Monitoring: View medical-grade analysis with band strengths

### Dream Dashboard
- Start monitoring and wait for deep sleep or click stop to generate dream image

## Troubleshooting

### Backend Issues
- Make sure port 8000 is not in use
- Check that all dependencies are installed: `pip install -r requirements.txt`
- Database will be created automatically on first run

### Frontend Issues
- Make sure port 3000 is not in use
- Clear browser cache if you see old data
- Check browser console for errors

### CORS Issues
- Backend CORS is configured for `localhost:3000` and `localhost:5173`
- If using a different port, update `main.py` CORS settings
