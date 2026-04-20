import pandas as pd
from sklearn.ensemble import IsolationForest
import numpy as np

def analyze_logs(log_content: str):
    # Parse lines, skipping empty ones
    lines = [line.strip() for line in log_content.split('\n') if line.strip()]
    
    if not lines:
        return {"overall_anomaly_score": 0.0, "total_lines": 0, "flagged_lines": []}
        
    # Extract numerical features for unsupervised anomaly detection
    # Features: length of line, num words, num digits, num special chars
    data = []
    for line in lines:
        length = len(line)
        words = len(line.split())
        digits = sum(c.isdigit() for c in line)
        special = sum(not c.isalnum() and not c.isspace() for c in line)
        data.append([length, words, digits, special])
        
    df = pd.DataFrame(data, columns=['length', 'words', 'digits', 'special'])
    
    # If we have very few logs, adjust the contamination assuming normal logs mostly
    contamination = 0.05
    if len(df) < 20: 
        contamination = 0.1
        
    # Create Isolation Forest model
    clf = IsolationForest(contamination=contamination, random_state=42)
    
    # Fit and predict (-1 is anomaly, 1 is normal)
    df['anomaly'] = clf.fit_predict(df)
    
    # Get anomaly scores (lower means more anomalous generally, we reverse it)
    scores = clf.decision_function(df[['length', 'words', 'digits', 'special']])
    
    outliers_idx = df.index[df['anomaly'] == -1].tolist()
    flagged = []
    for idx in outliers_idx:
        # Map raw score to a 0-1 scale where 1.0 is extremely anomalous
        raw_score = float(scores[idx])
        mapped_score = float(np.clip(0.5 - raw_score, 0.0, 1.0))
        
        flagged.append({
            "line_number": idx + 1,
            "line_content": lines[idx],
            "score": round(mapped_score, 2)
        })
        
    # Overall score represents the proportion of anomalies found
    overall_score = len(outliers_idx) / len(lines)
    
    return {
        "overall_anomaly_score": round(overall_score, 2),
        "total_lines": len(lines),
        "flagged_lines": flagged
    }
