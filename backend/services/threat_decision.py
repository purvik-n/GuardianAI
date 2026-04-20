import uuid
import datetime
from .rpa_layer import execute_rpa_response, get_severity

# Represents our core state storage for the aggregated threats
THREAT_DB = []

def evaluate_and_respond(source_type: str, source_identifier: str, raw_data: dict) -> dict:
    """Takes independent engine outputs, calculates a 0-100 score, logs state, and triggers RPA."""
    score = 0
    
    # 1. Evaluate VirusTotal / File Output
    if source_type == "file":
        status = raw_data.get("status")
        if status == "found":
            cat = raw_data.get("threat_category", "clean")
            stats = raw_data.get("stats", {})
            malicious_count = stats.get("malicious", 0)
            total = sum(stats.values())
            
            # Weighted ratio conversion
            if cat == "malicious":
                score = min(75 + (malicious_count / total if total > 0 else 0.5) * 50, 100)
            elif cat == "suspicious":
                score = min(40 + (malicious_count / total if total > 0 else 0.5) * 45, 80)
            else:
                score = 5 # harmless but registered
        else:
            score = 15 # Unknown hashes trigger low scrutiny
            
    # 2. Evaluate Gemini / Phish Output
    elif source_type == "phish":
        threat_type = raw_data.get("threat_type", "benign").lower()
        conf = raw_data.get("confidence_score", 0.0)
        
        if "benign" in threat_type or "clean" in threat_type:
            score = conf * 25
        elif "error" in threat_type:
            score = 35 # Parsing bounds
        else:
            # Dangerous context. Start at 50, scale up by confidence.
            score = min(50 + (conf * 50), 100)
            
    # 3. Evaluate IsoForest / Logs Output
    elif source_type == "logs":
        anomaly_score = raw_data.get("overall_anomaly_score", 0.0)
        # Assuming anomaly maps directly to severity; heavily anomalous gets highly scored
        score = min(anomaly_score * 120 + 5, 100) 

    # Determine standard bounding parameters
    final_score = int(min(max(score, 0), 100))
    severity = get_severity(final_score)
    
    # Build the structured Unified State
    threat_info = {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.datetime.now().isoformat(),
        "source_type": source_type,
        "source": source_identifier,
        "score": final_score,
        "severity": severity,
        "raw_engine_data": raw_data
    }
    
    # Commit state
    THREAT_DB.append(threat_info)
    
    # Pipe payload out to the Autonomous RPA Layer
    execute_rpa_response(threat_info)
    
    return threat_info
