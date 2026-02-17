import sqlite3
from datetime import datetime
from typing import Optional

DATABASE_PATH = "eeg_monitoring.db"

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database tables"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Sessions table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            electrode_count INTEGER NOT NULL,
            start_time TIMESTAMP,
            end_time TIMESTAMP,
            sleep_stage_data TEXT,
            disorder_data TEXT,
            band_strengths TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    """)
    
    # Insert default users
    default_users = [
        ("personal1", "pass123", "personal"),
        ("personal2", "pass123", "personal"),
        ("personal3", "pass123", "personal"),
        ("hospital1", "hosp123", "hospital"),
        ("hospital2", "hosp123", "hospital"),
        ("hospital3", "hosp123", "hospital"),
        ("dream1", "dream123", "dream"),
        ("dream2", "dream123", "dream"),
        ("dream3", "dream123", "dream"),
    ]
    
    for username, password, role in default_users:
        cursor.execute(
            "INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)",
            (username, password, role)
        )
    
    conn.commit()
    conn.close()

# Initialize database on import
init_db()
