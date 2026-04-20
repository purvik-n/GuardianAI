import os
import subprocess
import datetime
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

def get_severity(score: int) -> str:
    """Map operational scoring 0-100 to risk bands."""
    if score <= 30: return "Low"
    elif score <= 60: return "Medium"
    elif score <= 85: return "High"
    else: return "Critical"

def execute_rpa_response(threat_info: dict):
    """Triggers autonomous actions based on threat severity."""
    score = threat_info.get("score", 0)
    severity = threat_info.get("severity", "Low")
    source = threat_info.get("source", "Unknown")
    
    if severity == "Medium":
        print(f"\n[RPA ACTION] Medium severity trigger -> simulated SMS/Email alert dispatched indicating suspicious activity from {source}. Score: {score}")
        
    elif severity == "High":
        print(f"\n[RPA ACTION] High severity trigger -> Executing safe command line IP block simulation for {source}... ")
        try:
            # Safe cross-platform or Windows-centric subprocess that will execute without causing system harm
            subprocess.run(["cmd.exe", "/c", f"echo Firewall Rule Simulated: BLOCK INBOUND traffic from IP {source}"], check=True)
            print("[RPA ACTION] Subprocess constraint execution successful.")
        except Exception as e:
            print(f"[RPA ERROR] Subprocess execution failed: {e}")
            
    elif severity == "Critical":
        print(f"\n[RPA ACTION] CRITICAL severity trigger -> Threat levels exceeded thresholds. Instantiating Executive PDF Incident Report for {source}.")
        generate_incident_report(threat_info)

def generate_incident_report(threat_info):
    """Auto-generates a PDF structured response summary using ReportLab for Critical threats."""
    # Ensure reports directory exists
    reports_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports")
    os.makedirs(reports_dir, exist_ok=True)
    
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = os.path.join(reports_dir, f"rpa_incident_report_{timestamp}.pdf")
    
    doc = SimpleDocTemplate(filename, pagesize=letter)
    styles = getSampleStyleSheet()
    Story = []
    
    # Executive Header
    Story.append(Paragraph("GuardianAI - Critical Incident Report", styles["Title"]))
    Story.append(Spacer(1, 15))
    
    # Executive Summary Paragraph
    Story.append(Paragraph("Executive Summary", styles["Heading2"]))
    exec_text = (
        f"At {datetime.datetime.now().isoformat()}, the GuardianAI Autonomous Engine "
        f"detected a highly anomalous vector flagged as CRITICAL (Overall Score: {threat_info.get('score')}/100). "
        f"This threat originated from the evaluated asset source '{threat_info.get('source')}'. "
        f"Defensive automation layers were triggered immediately."
    )
    Story.append(Paragraph(exec_text, styles["BodyText"]))
    Story.append(Spacer(1, 10))
    
    # Detailed Asset Matrix
    Story.append(Paragraph("Affected Assets & Timeline Matrix", styles["Heading2"]))
    
    # Make sure we don't dump too large of a json string into the PDF
    raw_preview = str(threat_info.get("raw_data", {}))
    if len(raw_preview) > 300:
        raw_preview = raw_preview[:300] + "... [TRUNCATED]"
        
    details_html = f"""
    <b>Target ID:</b> {threat_info.get('id', 'N/A')}<br/><br/>
    <b>Evaluated Vector Category:</b> {threat_info.get('source_type').upper()}<br/><br/>
    <b>Assessed Operational Score:</b> {threat_info.get('score')} - CRITICAL BAND<br/><br/>
    <b>Underlying Engine Extract:</b><br/>
    {raw_preview}<br/><br/>
    <b>Calculated Timeline:</b><br/>
    - T-00:00: Vector analysis initiated and passed to ingestion engine.<br/>
    - T+00:01: Threat Decision Engine calculated confidence matrices above baseline normals.<br/>
    - T+00:02: Subsystems invoked RPA incident handler and successfully instantiated PDF lock.<br/>
    """
    Story.append(Paragraph(details_html, styles["BodyText"]))
    
    # Build Document
    try:
        doc.build(Story)
        print(f"[RPA SUCCESS] Successfully wrote critical PDF report to: {filename}")
        return filename
    except Exception as e:
        print(f"[RPA ERROR] PDF Generation dropped due to faulting operation: {e}")
        return None
