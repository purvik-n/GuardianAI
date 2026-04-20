import { v4 as uuid } from "uuid";

const now = () => new Date().toISOString();
const ago = (mins) => new Date(Date.now() - mins * 60 * 1000).toISOString();

export const DEMO_THREATS = [
  // ── Cluster 1: Banking Phish Campaign ───────────────────────────────────
  { id: uuid(), timestamp: ago(15), source_type: "phish", source: "http://secure-bankofamerica-login.ru/verify", score: 94, severity: "Critical", raw_engine_data: { threat_type: "Phishing", confidence_score: 0.97, attack_vector: "Email Link", explanation: "Typosquatting BofA domain with harvesting form.", recommended_action: "Block domain immediately." } },
  { id: uuid(), timestamp: ago(14), source_type: "phish", source: "http://paypal-security.ml/update-payment", score: 91, severity: "Critical", raw_engine_data: { threat_type: "Phishing", confidence_score: 0.95, attack_vector: "Email Link", explanation: "PayPal impersonation with credential exfiltration kit.", recommended_action: "Report URL to PhishTank." } },
  { id: uuid(), timestamp: ago(13), source_type: "phish", source: "click.fraudulent-mail-blast.xyz", score: 82, severity: "High", raw_engine_data: { threat_type: "Malware Delivery", confidence_score: 0.88, attack_vector: "Email Attachment", explanation: "Macro-laden DOCX dropper distributors.", recommended_action: "Isolate endpoint." } },
  { id: uuid(), timestamp: ago(12), source_type: "file", source: "invoice_march_2024.xlsm", score: 88, severity: "Critical", raw_engine_data: { status: "found", threat_category: "malicious", detection_ratio: "52/72", stats: { malicious: 52, suspicious: 10, harmless: 8, undetected: 2 } } },
  { id: uuid(), timestamp: ago(10), source_type: "file", source: "chrome_update_setup.exe", score: 76, severity: "High", raw_engine_data: { status: "found", threat_category: "suspicious", detection_ratio: "34/72", stats: { malicious: 34, suspicious: 14, harmless: 20, undetected: 4 } } },

  // ── Cluster 2: Ransomware Infrastructure ────────────────────────────────
  { id: uuid(), timestamp: ago(8), source_type: "logs", source: "nginx_access_2024_03_15.log", score: 79, severity: "High", raw_engine_data: { overall_anomaly_score: 0.65, total_lines: 48321, flagged_lines: 142 } },
  { id: uuid(), timestamp: ago(7), source_type: "phish", source: "192.168.1.204 POST /wp-admin/admin-ajax.php", score: 68, severity: "High", raw_engine_data: { threat_type: "Brute Force", confidence_score: 0.78, attack_vector: "HTTP", explanation: "WordPress xmlrpc brute force via compromised residential proxy.", recommended_action: "Rate-limit and geo-block." } },
  { id: uuid(), timestamp: ago(5), source_type: "logs", source: "auth_syslog_2024_q1.log", score: 55, severity: "Medium", raw_engine_data: { overall_anomaly_score: 0.45, total_lines: 12400, flagged_lines: 38 } },
  { id: uuid(), timestamp: ago(3), source_type: "file", source: "backup_restore.bat", score: 45, severity: "Medium", raw_engine_data: { status: "found", threat_category: "suspicious", detection_ratio: "18/72", stats: { malicious: 18, suspicious: 20, harmless: 28, undetected: 6 } } },
  { id: uuid(), timestamp: ago(1), source_type: "phish", source: "https://cdn.jsdelivr.net/gh/legit-looking/payload@main/loader.js", score: 30, severity: "Low", raw_engine_data: { threat_type: "Suspicious Script", confidence_score: 0.38, attack_vector: "Supply Chain", explanation: "CDN-hosted JS with obfuscated loader patterns.", recommended_action: "Monitor for further activity." } },
];

export const DEMO_TICKER_HEADLINES = [
  { title: "Critical RCE Vulnerability Discovered in Widely Used Open-Source Library", url: "https://thehackernews.com" },
  { title: "LockBit 3.0 Ransomware Gang Targets Healthcare Sector with New Variant", url: "https://bleepingcomputer.com" },
  { title: "CISA Adds 6 New Exploited Vulnerabilities to KEV Catalog", url: "https://darkreading.com" },
  { title: "Nation-State APT Group Uses AI-Generated Spear Phishing to Bypass Filters", url: "https://thehackernews.com" },
  { title: "Over 2M Records Leaked in Dark Web After Finance Portal Breach", url: "https://bleepingcomputer.com" },
  { title: "MITRE Updates ATT&CK Framework with 20 New Techniques for 2024", url: "https://darkreading.com" },
];

export const DEMO_WAVE = [
  { id: uuid(), timestamp: now(), source_type: "phish", source: "http://dhl-tracking-update.xyz/parcel/9ZC33", score: 88, severity: "Critical", raw_engine_data: { threat_type: "Phishing", confidence_score: 0.92 } },
  { id: uuid(), timestamp: now(), source_type: "file",  source: "putty_backdoored.exe", score: 97, severity: "Critical", raw_engine_data: { status: "found", threat_category: "malicious", detection_ratio: "68/72" } },
  { id: uuid(), timestamp: now(), source_type: "logs",  source: "prod_firewall_april.log", score: 62, severity: "High", raw_engine_data: { overall_anomaly_score: 0.51, total_lines: 5200, flagged_lines: 21 } },
];
