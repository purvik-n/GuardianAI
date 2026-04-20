import { useEffect, useRef, useState } from "react";
import { DEMO_TICKER_HEADLINES } from "../data/demoData";

const API = "http://localhost:8000/api/news/feed";
const REFRESH_MS = 30 * 60 * 1000; // 30 minutes

export function NewsTickerBar({ demoMode = false }) {
  const [headlines, setHeadlines] = useState([]);

  const fetchHeadlines = async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      if (data.status === "success" && data.data.length > 0) {
        setHeadlines(data.data.map((a) => ({ title: a.title, url: a.url })));
      } else if (demoMode) {
        setHeadlines(DEMO_TICKER_HEADLINES);
      }
    } catch {
      // On network failure load demo headlines if demo mode is on
      if (demoMode) setHeadlines(DEMO_TICKER_HEADLINES);
    }
  };

  useEffect(() => {
    fetchHeadlines();
    const interval = setInterval(fetchHeadlines, REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  if (!headlines.length) return null;

  // Duplicate content for seamless infinite loop
  const tickerContent = [...headlines, ...headlines];
  const text = tickerContent
    .map((h) => h.title)
    .join("  •  ");

  return (
    <>
      {/* Inject keyframe animation via style tag — no Tailwind keyframe needed */}
      <style>{`
        @keyframes ticker-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ticker-track {
          animation: ticker-scroll 60s linear infinite;
          white-space: nowrap;
          display: inline-block;
        }
        .ticker-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: "40px",
          zIndex: 9999,
          background: "rgba(0,0,0,0.92)",
          borderTop: "1px solid rgba(220,38,38,0.35)",
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
          backdropFilter: "blur(8px)",
        }}
      >
        {/* Left badge */}
        <div
          style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "0 16px",
            borderRight: "1px solid rgba(220,38,38,0.3)",
            height: "100%",
            background: "rgba(220,38,38,0.08)",
          }}
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: "#dc2626",
              boxShadow: "0 0 8px rgba(220,38,38,0.9)",
              animation: "pulse 1.5s ease-in-out infinite",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              color: "#ef4444",
              fontSize: "10px",
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: "700",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            ⚡ THREAT INTEL
          </span>
        </div>

        {/* Scrolling track */}
        <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
          <div className="ticker-track">
            {tickerContent.map((h, i) => (
              <span key={i} style={{ display: "inline" }}>
                <a
                  href={h.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "#94a3b8",
                    fontSize: "11px",
                    fontFamily: "'JetBrains Mono', monospace",
                    textDecoration: "none",
                    transition: "color 0.2s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => (e.target.style.color = "#e2e8f0")}
                  onMouseLeave={(e) => (e.target.style.color = "#94a3b8")}
                >
                  {h.title}
                </a>
                <span style={{ color: "#dc2626", margin: "0 20px", opacity: 0.5 }}>•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
