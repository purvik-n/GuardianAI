import os
import json
import google.generativeai as genai

def scan_text_gemini(text: str):
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not set in environment variables.")
        
    genai.configure(api_key=GEMINI_API_KEY)
    
    # We use a model that supports JSON response output natively
    model = genai.GenerativeModel('gemini-1.5-pro-latest')

    prompt = f"""
    You are a cybersecurity expert analyzing text/URLs for phishing attempts.
    Analyze the following text or URL for phishing and cyber threats.
    
    Return ONLY a valid JSON object.
    The JSON object must have EXACTLY these keys:
    - threat_type: (string) category of the threat (e.g., 'Phishing', 'Malware Delivery', 'Benign')
    - confidence_score: (float) continuous value from 0.0 to 1.0
    - attack_vector: (string) how the attack is delivered
    - explanation: (string) detailed reasoning for your analysis
    - recommended_action: (string) what the user should do next

    Text/URL to analyze:
    {text}
    """
    
    response = model.generate_content(
        prompt,
        generation_config={"response_mime_type": "application/json"}
    )
    
    try:
        result = json.loads(response.text)
        return result
    except json.JSONDecodeError:
        return {
            "threat_type": "parsing_error",
            "confidence_score": 0.0,
            "attack_vector": "unknown",
            "explanation": "Failed to parse AI response as JSON.",
            "recommended_action": "Manual review required.",
            "raw_response": response.text
        }
