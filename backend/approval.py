import uuid
import sqlite3
import os
import json
from datetime import datetime

DB_FILE = os.path.join(os.path.dirname(__file__), "helpbot.db")

def get_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id TEXT PRIMARY KEY,
            action TEXT,
            details TEXT,
            status TEXT DEFAULT 'pending',
            created_at TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()

def create_approval(action, details):
    approval_id = str(uuid.uuid4())[:8]
    conn = get_connection()
    conn.execute(
        "INSERT INTO bookings (id, action, details, status, created_at) VALUES (?, ?, ?, ?, ?)",
        (approval_id, action, json.dumps(details, ensure_ascii=False), "pending", datetime.now().strftime("%d-%m-%Y %I:%M %p"))
    )
    conn.commit()
    conn.close()
    print(f"NAYI BOOKING DATABASE ME SAVE: {approval_id} - {details}")
    return approval_id

def decide(approval_id, decision):
    conn = get_connection()
    row = conn.execute("SELECT * FROM bookings WHERE id = ?", (approval_id,)).fetchone()
    if not row:
        conn.close()
        return "Error: Ye approval ID hai hi nahi"
    conn.execute("UPDATE bookings SET status = ? WHERE id = ?", (decision, approval_id))
    conn.commit()
    row = conn.execute("SELECT * FROM bookings WHERE id = ?", (approval_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

def get_pending():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM bookings WHERE status = 'pending' ORDER BY created_at DESC").fetchall()
    conn.close()
    return {row["id"]: row_to_dict(row) for row in rows}

def get_all():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM bookings ORDER BY created_at DESC").fetchall()
    conn.close()
    return [row_to_dict(row) for row in rows]

def row_to_dict(row):
    return {
        "id": row["id"],
        "action": row["action"],
        "details": json.loads(row["details"]),
        "status": row["status"],
        "created_at": row["created_at"]
    }