import os
import json
import uuid
import datetime
import google.generativeai as genai
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import JSONResponse
from typing import Optional
from db.sandbox_db import init_db, store_result, get_all_results

# Ensure DB table exists
init_db()

router = APIRouter(prefix="/api/sandbox", tags=["Sandbox"])

SANDBOX_SYSTEM_PROMPT = """You are a malware sandbox analysis engine. The user has submitted a file or URL for behavioral analysis. Generate a realistic, detailed sandbox execution report as if the file was actually executed in an isolated Windows 10 VM. Respond ONLY in valid JSON with this structure:
{
  "verdict": "malicious" | "suspicious" | "clean",
  "confidence": 0.0-1.0,
  "execution_time_ms": number,
  "processes_created": [{"pid": number, "name": string, "cmd": string}],
  "network_connections": [{"dst_ip": string, "port": number, "protocol": string, "domain": string}],
  "file_operations": [{"operation": "create"|"delete"|"modify"|"read", "path": string}],
  "registry_changes": [{"key": string, "action": string, "value": string}],
  "dns_queries": [string],
  "screenshots": [],
  "ioc_summary": {"ips": [string], "domains": [string], "hashes": [string]},
  "mitre_attack_techniques": [{"id": string, "name": string, "tactic": string}],
  "risk_score": 0-100,
  "behavioral_summary": string
}"""

TACTIC_COLORS = {
    "initial-access": "rose",
    "execution": "orange",
    "persistence": "amber",
    "privilege-escalation": "yellow",
    "defense-evasion": "violet",
    "credential-access": "purple",
    "discovery": "sky",
    "lateral-movement": "blue",
    "collection": "indigo",
    "command-and-control": "cyan",
    "exfiltration": "teal",
    "impact": "red",
}


@router.post("/analyze")
async def analyze_sample(
    analysis_depth: str = Form("quick"),
    url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is not configured.")

    if not file and not url:
        raise HTTPException(status_code=400, detail="Must supply either a file or a URL.")

    # Build contextual user turn based on submission type
    if file:
        content_bytes = await file.read()
        source_name = file.filename
        source_type = "file"
        user_prompt = (
            f"Analyze this file submission for the sandbox:\n"
            f"Filename: {file.filename}\n"
            f"Content-Type: {file.content_type}\n"
            f"File size: {len(content_bytes)} bytes\n"
            f"Analysis depth: {analysis_depth}\n\n"
            f"Generate a {'detailed deep' if analysis_depth == 'deep' else 'quick'} sandbox analysis report."
        )
    else:
        source_name = url
        source_type = "url"
        user_prompt = (
            f"Analyze this URL submission for the sandbox:\n"
            f"URL: {url}\n"
            f"Analysis depth: {analysis_depth}\n\n"
            f"Generate a {'detailed deep' if analysis_depth == 'deep' else 'quick'} sandbox analysis report."
        )

    # Query Gemini with the strict system prompt
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel(
            model_name="gemini-1.5-pro-latest",
            system_instruction=SANDBOX_SYSTEM_PROMPT,
        )
        response = model.generate_content(
            user_prompt,
            generation_config={"response_mime_type": "application/json"},
        )
        analysis = json.loads(response.text)
    except json.JSONDecodeError:
        raise HTTPException(status_code=502, detail="Gemini returned malformed JSON.")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini API error: {str(e)}")

    # Persist to SQLite
    result_id = str(uuid.uuid4())
    store_result(
        result_id=result_id,
        source_name=source_name,
        source_type=source_type,
        analysis_depth=analysis_depth,
        verdict=analysis.get("verdict", "unknown"),
        risk_score=int(analysis.get("risk_score", 0)),
        result=analysis,
    )

    return {
        "status": "success",
        "id": result_id,
        "submitted_at": datetime.datetime.now().isoformat(),
        "source_name": source_name,
        "source_type": source_type,
        "analysis_depth": analysis_depth,
        "data": analysis,
    }


@router.get("/results")
async def list_results():
    rows = get_all_results()
    return {"status": "success", "data": rows}
