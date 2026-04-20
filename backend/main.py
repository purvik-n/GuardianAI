from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

import os
import uuid
import datetime

# Load env variables including API Keys
load_dotenv()

from services.file_eye import scan_file_virustotal
from services.phish_eye import scan_text_gemini
from services.log_eye import analyze_logs
from services.threat_decision import evaluate_and_respond, THREAT_DB
from services.rpa_layer import generate_incident_report
from routers.sandbox import router as sandbox_router
from routers.news import router as news_router

app = FastAPI(title="GuardianAI Core Brain", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sandbox_router)
app.include_router(news_router)

class PhishRequest(BaseModel):
    text: str | None = None
    url: str | None = None

@app.get("/")
def health_check():
    return {"status": "GuardianAI Backed is routing effectively"}

@app.get("/api/threats")
def get_threats():
    """Returns the unified state of all threats evaluated globally."""
    # Returning the database chronologically reversed (newest first)
    return {"status": "success", "data": THREAT_DB[::-1]}

@app.post("/api/threats/add")
async def add_threats_from_ioc(payload: dict):
    """Accepts IOCs from the Sandbox panel and injects them into the global threat feed."""
    iocs = payload.get("iocs", [])
    added = []
    for ioc in iocs:
        threat_record = {
            "id": str(uuid.uuid4()),
            "timestamp": datetime.datetime.now().isoformat(),
            "source_type": ioc.get("type", "ioc"),
            "source": ioc.get("value", "unknown"),
            "score": ioc.get("score", 75),
            "severity": ioc.get("severity", "High"),
            "raw_engine_data": {"origin": "sandbox_ioc_export"},
        }
        THREAT_DB.append(threat_record)
        added.append(threat_record)
    return {"status": "success", "added": len(added), "threats": added}


@app.get("/api/reports/download/{threat_id}")
async def download_report(threat_id: str):
    threat = next((t for t in THREAT_DB if t["id"] == threat_id), None)
    if not threat:
        raise HTTPException(status_code=404, detail="Threat trace not found in memory")
        
    filename = generate_incident_report(threat)
    if not filename or not os.path.exists(filename):
        raise HTTPException(status_code=500, detail="Failed to synthesize PDF report")
        
    return FileResponse(
        path=filename,
        filename=f"GuardianAI_Incident_Report_{threat_id[:8]}.pdf",
        media_type="application/pdf"
    )

@app.post("/api/scan/file")
async def api_scan_file(file: UploadFile = File(...)):
    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            
        raw_result = scan_file_virustotal(content)
        
        # Route to Central Decision Engine
        unified_state = evaluate_and_respond(
            source_type="file", 
            source_identifier=file.filename,
            raw_data=raw_result
        )
        
        return {"status": "success", "data": unified_state}
    except ValueError as ve:
        raise HTTPException(status_code=500, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File scan failed: {str(e)}")

@app.post("/api/scan/phish")
async def api_scan_phish(payload: PhishRequest):
    target = payload.text or payload.url
    if not target:
        raise HTTPException(status_code=400, detail="Must provide either text or url inside JSON body.")
        
    try:
        raw_result = scan_text_gemini(target)
        
        # Route to Central Decision Engine
        unified_state = evaluate_and_respond(
            source_type="phish", 
            source_identifier=(target[:50] + "..") if len(target) > 50 else target,
            raw_data=raw_result
        )
        return {"status": "success", "data": unified_state}
    except ValueError as ve:
        raise HTTPException(status_code=500, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Phishing scan failed: {str(e)}")

@app.post("/api/scan/logs")
async def api_scan_logs(file: UploadFile = File(...)):
    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Uploaded log file is empty.")
            
        try:
            log_str = content.decode('utf-8')
        except UnicodeDecodeError:
            log_str = content.decode('latin-1')
            
        raw_result = analyze_logs(log_str)
        
        # Route to Central Decision Engine
        unified_state = evaluate_and_respond(
            source_type="logs", 
            source_identifier=file.filename,
            raw_data=raw_result
        )
        return {"status": "success", "data": unified_state}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Log scan failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
