# EEG-Based Sleep Monitoring and Dream Image Synthesis System

A full-stack web application for EEG-based sleep monitoring with dream image synthesis capabilities.

## Tech Stack

- **Frontend**: React + Tailwind CSS + React Router + Recharts
- **Backend**: Python FastAPI
- **Authentication**: JWT-based authentication
- **Database**: SQLite
- **AI Integration**: Modular Python AI architecture
- **PDF Generation**: ReportLab

## Features

### Three User Roles

1. **Personal Users**: Live monitoring and recorded EEG analysis
2. **Hospital Users**: Medical-grade EEG monitoring with band strength analysis
3. **Dream Researchers**: Dream image synthesis from EEG data

### Key Features

- Real-time EEG waveform visualization
- Sleep stage classification (REM, Deep, Light)
- Sleep disorder detection
- EEG band strength analysis
- Dream image synthesis
- PDF report generation
- Medical-grade UI design

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the backend server:
```bash
python main.py
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Demo Credentials

### Personal Login
- Username: `personal1` / Password: `pass123`
- Username: `personal2` / Password: `pass123`
- Username: `personal3` / Password: `pass123`

### Hospital Login
- Username: `hospital1` / Password: `hosp123`
- Username: `hospital2` / Password: `hosp123`
- Username: `hospital3` / Password: `hosp123`

### Dream Researcher Login
- Username: `dream1` / Password: `dream123`
- Username: `dream2` / Password: `dream123`
- Username: `dream3` / Password: `dream123`

## Project Structure

```
neurosenseapp/
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── auth.py                 # JWT authentication
│   ├── database.py             # SQLite database setup
│   ├── models.py               # Pydantic models
│   ├── report_generator.py     # PDF report generation
│   ├── routers/
│   │   ├── auth.py             # Authentication routes
│   │   ├── personal.py         # Personal user routes
│   │   ├── hospital.py         # Hospital user routes
│   │   └── dream.py            # Dream researcher routes
│   └── ai_modules/
│       ├── sleep_stage_model.py
│       ├── disorder_detection_model.py
│       ├── band_strength_model.py
│       └── dream_generator_model.py
│
└── frontend/
    ├── src/
    │   ├── pages/              # Page components
    │   ├── components/         # Reusable components
    │   ├── context/            # React context (Auth)
    │   └── App.jsx             # Main app component
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/login/personal` - Personal user login
- `POST /api/auth/login/hospital` - Hospital user login
- `POST /api/auth/login/dream` - Dream researcher login

### Personal Routes
- `POST /api/personal/live-monitoring/start` - Start live monitoring
- `GET /api/personal/live-monitoring/data` - Get monitoring data
- `POST /api/personal/live-monitoring/stop` - Stop monitoring
- `GET /api/personal/live-monitoring/report` - Download PDF report
- `POST /api/personal/recorded-eeg/analyze` - Analyze uploaded EEG
- `GET /api/personal/recorded-eeg/report` - Download analysis report

### Hospital Routes
- `POST /api/hospital/live-monitoring/start` - Start monitoring
- `GET /api/hospital/live-monitoring/data` - Get monitoring data
- `POST /api/hospital/live-monitoring/stop` - Stop monitoring
- `GET /api/hospital/live-monitoring/report` - Download medical report

### Dream Routes
- `POST /api/dream/monitoring/start` - Start dream monitoring
- `GET /api/dream/monitoring/data` - Get monitoring data
- `POST /api/dream/monitoring/stop` - Stop and generate dream image
- `GET /api/dream/recorded-eeg/analyze` - Analyze recorded EEG for dreams

## Notes

- The AI modules currently simulate realistic outputs. The architecture is designed to easily integrate real ML models.
- The database is initialized automatically on first run with default users.
- All routes are protected with JWT authentication and role-based access control.
