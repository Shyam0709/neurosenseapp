from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from routers import personal, hospital, dream, auth
import uvicorn

app = FastAPI(title="EEG Sleep Monitoring System", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(personal.router, prefix="/api/personal", tags=["personal"])
app.include_router(hospital.router, prefix="/api/hospital", tags=["hospital"])
app.include_router(dream.router, prefix="/api/dream", tags=["dream"])

@app.get("/")
def root():
    return {"message": "EEG Sleep Monitoring System API"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
