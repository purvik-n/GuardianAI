<div align="center">

# 🛡️ GuardianAI

### Autonomous Cyber Defense Platform

*Analyze. Correlate. Respond. Automatically.*

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![VirusTotal](https://img.shields.io/badge/VirusTotal-API-394EFF?style=for-the-badge&logo=virustotal&logoColor=white)](https://virustotal.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## 🔍 What is GuardianAI?

**GuardianAI** is a full-stack autonomous cyber defense platform designed to detect, analyze, and respond to cybersecurity threats in real time. Powered by a multi-engine pipeline — combining VirusTotal file reputation, Google Gemini phishing analysis, and ML-based log anomaly detection — GuardianAI surfaces actionable intelligence through a premium 2030-style dark dashboard, complete with automated RPA incident reporting and live threat feed correlation.

> Built for the modern SOC analyst who needs **speed**, **accuracy**, and **automation** — all in one place.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🧠 **AI Threat Decision Engine** | Unified scoring engine that normalizes outputs from 3 independent analysis backends into a single 0–100 threat score |
| 🦠 **File Detonation Sandbox** | Upload any file for VirusTotal deep scan — extracts IOCs and injects them into the live threat feed automatically |
| 🎣 **Phishing / URL Analysis** | Google Gemini LLM analyzes text & URLs for phishing signals with confidence scoring |
| 📊 **Log Anomaly Detection** | Isolation Forest ML model detects anomalous patterns in uploaded server/system logs |
| 📰 **Live Threat Intel Feed** | RSS-powered news aggregator pulling from top cybersecurity sources in real time |
| 📈 **Threat Correlation Graph** | Interactive D3.js force-directed graph visualizing relationships between detected threats |
| 📄 **Automated RPA Reporting** | One-click PDF incident report generation using autonomous RPA layer with ReportLab |
| ⚡ **Metrics Dashboard** | Live metrics grid showing threat counts, severity distribution, and system health |

---

## 🏗️ Architecture

```
GuardianAI/
├── backend/                    # FastAPI Core Brain
│   ├── main.py                 # API entry point & route orchestration
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Environment variable template
│   ├── routers/
│   │   ├── sandbox.py          # File detonation & IOC extraction endpoints
│   │   └── news.py             # RSS threat intel feed aggregator
│   └── services/
│       ├── file_eye.py         # VirusTotal file reputation engine
│       ├── phish_eye.py        # Google Gemini phishing analysis engine
│       ├── log_eye.py          # Isolation Forest log anomaly detector
│       ├── threat_decision.py  # Unified threat scoring & state management
│       └── rpa_layer.py        # Autonomous RPA incident response & PDF generation
│
└── frontend/                   # React + Vite Dashboard
    └── src/
        ├── App.jsx             # Main app with routing & global state
        ├── components/
        │   ├── SandboxPanel.jsx       # File upload & detonation UI
        │   ├── LiveThreatFeed.jsx     # Real-time threat event stream
        │   ├── CorrelationGraph.jsx   # D3.js force-directed threat graph
        │   ├── NewsFeedPanel.jsx      # Cyber threat intelligence news
        │   ├── NewsTickerBar.jsx      # Scrolling live news ticker
        │   ├── MetricsGrid.jsx        # KPI metrics cards
        │   ├── ScannerPanels.jsx      # Phishing & log scanner UIs
        │   └── Navigation.jsx         # Sidebar navigation
        └── context/            # React Context for global threat state
```

---

## 🔬 Analysis Engines

### 🧬 Engine 1 — FileEye (VirusTotal)
Computes a threat score from VirusTotal's multi-engine results:
- `malicious` category → Score: `75 + (ratio × 50)`, capped at `100`
- `suspicious` category → Score: `40 + (ratio × 45)`, capped at `80`
- `unknown` hash → Low scrutiny score of `15`

### 🤖 Engine 2 — PhishEye (Google Gemini)
Sends text or URLs to Gemini for zero-shot phishing classification:
- `benign` → Score: `confidence × 25`
- Threat detected → Score: `50 + (confidence × 50)`
- Returns structured threat type + confidence from raw LLM output

### 📊 Engine 3 — LogEye (Isolation Forest)
Parses uploaded log files and trains an Isolation Forest model on-the-fly:
- Extracts numerical features (status codes, byte patterns, etc.)
- Outputs a normalized anomaly score → mapped to 0–100 threat scale

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 20+
- API Keys: [Google Gemini](https://aistudio.google.com) · [VirusTotal](https://www.virustotal.com/gui/join-us)

---

### 1️⃣ Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# → Edit .env and add your API keys

# Start the server
python main.py
# API running at http://localhost:8000
```

### 2️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
# Dashboard running at http://localhost:5173
```

---

## 🔐 Environment Variables

Create a `backend/.env` file based on `.env.example`:

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here
```

| Variable | Where to get it |
|---|---|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) |
| `VIRUSTOTAL_API_KEY` | [VirusTotal API](https://www.virustotal.com/gui/my-apikey) |

---

## 🌐 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/api/threats` | Fetch all evaluated threats |
| `POST` | `/api/threats/add` | Inject IOCs from sandbox into threat feed |
| `POST` | `/api/scan/file` | Upload & analyze a file (VirusTotal) |
| `POST` | `/api/scan/phish` | Analyze text/URL for phishing (Gemini) |
| `POST` | `/api/scan/logs` | Upload & analyze log file (ML) |
| `GET` | `/api/reports/download/{id}` | Download PDF incident report |
| `GET` | `/api/news` | Fetch latest cyber threat intelligence news |
| `POST` | `/sandbox/analyze` | Detonate file in sandbox environment |

> **Interactive docs:** `http://localhost:8000/docs` (Swagger UI)

---

## 🛠️ Tech Stack

### Backend
- **[FastAPI](https://fastapi.tiangolo.com/)** — High-performance async REST API
- **[Google Gemini API](https://deepmind.google/technologies/gemini/)** — LLM-powered phishing detection
- **[VirusTotal API](https://docs.virustotal.com/)** — Multi-engine file reputation
- **[scikit-learn](https://scikit-learn.org/)** — Isolation Forest anomaly detection
- **[ReportLab](https://www.reportlab.com/)** — Programmatic PDF generation (RPA Layer)
- **[feedparser](https://feedparser.readthedocs.io/)** — RSS feed parsing for threat intel

### Frontend
- **[React 19](https://react.dev/)** + **[Vite 8](https://vitejs.dev/)** — Ultra-fast SPA
- **[TailwindCSS 4](https://tailwindcss.com/)** — Utility-first styling
- **[D3.js v7](https://d3js.org/)** — Force-directed threat correlation graph
- **[Framer Motion](https://www.framer.com/motion/)** — Fluid UI animations
- **[Lucide React](https://lucide.dev/)** — Modern icon system
- **[Axios](https://axios-http.com/)** — HTTP client for API comms

---

## 📸 Dashboard Overview

The GuardianAI dashboard features:

- 🌑 **2030-style dark UI** with cyan/emerald accent palette
- ⚡ **Real-time threat event stream** with severity badges
- 🕸️ **Force-directed correlation graph** linking related threat nodes
- 📰 **Live intel ticker bar** at the top with scrolling CVE/threat news
- 🗂️ **Tabbed scanner panels** — File, Phishing, Log analysis in one view
- 📤 **One-click PDF export** for any detected threat record

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ for the cybersecurity community

**[⬆ Back to Top](#️-guardianai)**

</div>
