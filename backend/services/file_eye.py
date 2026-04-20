import hashlib
import os
import requests

def scan_file_virustotal(file_content: bytes):
    VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY")
    if not VIRUSTOTAL_API_KEY:
        raise ValueError("VIRUSTOTAL_API_KEY is not set in environment variables.")
    
    # Compute SHA256 of the file
    sha256_hash = hashlib.sha256(file_content).hexdigest()
    
    headers = {
        "x-apikey": VIRUSTOTAL_API_KEY
    }
    
    # Check if file has already been analyzed in VT
    url = f"https://www.virustotal.com/api/v3/files/{sha256_hash}"
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        data = response.json()
        attributes = data.get("data", {}).get("attributes", {})
        last_analysis_stats = attributes.get("last_analysis_stats", {})
        
        malicious = last_analysis_stats.get("malicious", 0)
        undetected = last_analysis_stats.get("undetected", 0)
        harmless = last_analysis_stats.get("harmless", 0)
        suspicious = last_analysis_stats.get("suspicious", 0)
        
        total = malicious + undetected + harmless + suspicious
        detection_ratio = f"{malicious}/{total}" if total > 0 else "0/0"
        
        threat_category = "clean"
        if malicious > 0:
            threat_category = "malicious"
        elif suspicious > 0:
            threat_category = "suspicious"
            
        return {
            "hash": sha256_hash,
            "detection_ratio": detection_ratio,
            "threat_category": threat_category,
            "stats": last_analysis_stats,
            "status": "found"
        }
    elif response.status_code == 404:
        return {
            "hash": sha256_hash,
            "detection_ratio": "0/0",
            "threat_category": "unknown",
            "message": "File not found in VirusTotal database (not previously scanned)",
            "status": "not_found"
        }
    else:
        response.raise_for_status()
