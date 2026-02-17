from fastapi import APIRouter, Depends, HTTPException, status
from datetime import timedelta
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent.parent))

from database import get_db
from models import LoginRequest, LoginResponse
from auth import create_access_token, verify_password

router = APIRouter()

@router.post("/login/personal", response_model=LoginResponse)
def login_personal(credentials: LoginRequest):
    """Personal user login"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT username, password, role FROM users WHERE username = ? AND role = 'personal'",
        (credentials.username,)
    )
    user = cursor.fetchone()
    conn.close()
    
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    access_token = create_access_token(
        data={"sub": user["username"], "role": user["role"]}
    )
    
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        role=user["role"],
        username=user["username"]
    )

@router.post("/login/hospital", response_model=LoginResponse)
def login_hospital(credentials: LoginRequest):
    """Hospital user login"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT username, password, role FROM users WHERE username = ? AND role = 'hospital'",
        (credentials.username,)
    )
    user = cursor.fetchone()
    conn.close()
    
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    access_token = create_access_token(
        data={"sub": user["username"], "role": user["role"]}
    )
    
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        role=user["role"],
        username=user["username"]
    )

@router.post("/login/dream", response_model=LoginResponse)
def login_dream(credentials: LoginRequest):
    """Dream researcher login"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT username, password, role FROM users WHERE username = ? AND role = 'dream'",
        (credentials.username,)
    )
    user = cursor.fetchone()
    conn.close()
    
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    access_token = create_access_token(
        data={"sub": user["username"], "role": user["role"]}
    )
    
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        role=user["role"],
        username=user["username"]
    )
