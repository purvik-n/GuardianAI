import sqlite3
import os
import json
import uuid
import datetime
from pathlib import Path

DB_PATH = Path(__file__).parent.parent / "guardian_sandbox.db"

def get_connection():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sandbox_results (
            id TEXT PRIMARY KEY,
            submitted_at TEXT NOT NULL,
            source_name TEXT,
            source_type TEXT,
            analysis_depth TEXT,
            verdict TEXT,
            risk_score INTEGER,
            result_json TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

def store_result(result_id: str, source_name: str, source_type: str,
                 analysis_depth: str, verdict: str, risk_score: int, result: dict):
    conn = get_connection()
    conn.execute(
        """INSERT INTO sandbox_results 
           (id, submitted_at, source_name, source_type, analysis_depth, verdict, risk_score, result_json) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (result_id, datetime.datetime.now().isoformat(), source_name, source_type,
         analysis_depth, verdict, risk_score, json.dumps(result))
    )
    conn.commit()
    conn.close()

def get_all_results():
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM sandbox_results ORDER BY submitted_at DESC"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]
