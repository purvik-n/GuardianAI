import { useEffect, useState, useCallback, useRef } from "react";
import { Toaster } from "react-hot-toast";
import { LayoutDashboard, FlaskConical, Newspaper } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { LoadingProvider } from "./context/LoadingContext";
import { TopProgressBar } from "./components/TopProgressBar";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { HelpModal } from "./components/HelpModal";
import { Navigation } from "./components/Navigation";
import { MetricsGrid } from "./components/MetricsGrid";
import { ScannerPanels } from "./components/ScannerPanels";
import { LiveThreatFeed } from "./components/LiveThreatFeed";
import { CorrelationGraph } from "./components/CorrelationGraph";
import { SandboxPanel } from "./components/SandboxPanel";
import { NewsFeedPanel } from "./components/NewsFeedPanel";
import { NewsTickerBar } from "./components/NewsTickerBar";
import { DEMO_THREATS, DEMO_WAVE } from "./data/demoData";

// ─── Sidebar view config ──────────────────────────────────────────────────────
const VIEWS = [
  { id: "dashboard", label: "Dashboard",    icon: LayoutDashboard, shortcut: "1" },
  { id: "sandbox",   label: "Sandbox",      icon: FlaskConical,    shortcut: "2" },
  { id: "intel",     label: "Threat Intel", icon: Newspaper,       shortcut: "3" },
];

// ─── Inner app (has access to LoadingContext) ─────────────────────────────────
function AppInner() {
  const [threats, setThreats]       = useState([]);
  const [activeView, setActiveView] = useState("dashboard");
  const [demoMode, setDemoMode]     = useState(false);
  const [helpOpen, setHelpOpen]     = useState(false);
  const demoTimersRef               = useRef([]);

  // ── Live threat polling ────────────────────────────────────────────────────
  const fetchThreats = useCallback(async () => {
    if (demoMode) return; // don't overwrite demo data with live data mid-demo
    try {
      const res  = await fetch("http://localhost:8000/api/threats");
      const data = await res.json();
      if (data.status === "success") setThreats(data.data);
    } catch {/* backend may be offline; stay quiet */}
  }, [demoMode]);

  useEffect(() => {
    fetchThreats();
    const id = setInterval(fetchThreats, 5000);
    return () => clearInterval(id);
  }, [fetchThreats]);

  // ── Demo Mode ─────────────────────────────────────────────────────────────
  const activateDemo = useCallback(() => {
    // Load the 10 pre-built threats instantly
    setThreats([...DEMO_THREATS]);

    // Cascade 3 more threats at 5s, 10s, 15s
    DEMO_WAVE.forEach((threat, i) => {
      const tid = setTimeout(() => {
        setThreats(prev => [threat, ...prev]);
      }, (i + 1) * 5000);
      demoTimersRef.current.push(tid);
    });
  }, []);

  const deactivateDemo = useCallback(() => {
    demoTimersRef.current.forEach(clearTimeout);
    demoTimersRef.current = [];
    setThreats([]);
    fetchThreats(); // reload live data
  }, [fetchThreats]);

  const handleDemoToggle = useCallback(() => {
    setDemoMode(prev => {
      if (!prev) activateDemo();
      else deactivateDemo();
      return !prev;
    });
  }, [activateDemo, deactivateDemo]);

  // ── Global Keyboard Shortcuts ──────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      // ? → help modal
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setHelpOpen(prev => !prev);
        return;
      }
      // Esc → close help
      if (e.key === "Escape") {
        setHelpOpen(false);
        return;
      }
      // Ctrl+1/2/3 → switch tabs
      if (e.ctrlKey && ["1","2","3"].includes(e.key)) {
        e.preventDefault();
        const idx = parseInt(e.key, 10) - 1;
        if (VIEWS[idx]) setActiveView(VIEWS[idx].id);
        return;
      }
      // Ctrl+S → sandbox
      if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        setActiveView("sandbox");
        return;
      }
      // Ctrl+N → intel
      if (e.ctrlKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        setActiveView("intel");
        return;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const totalThreats    = threats.length;
  const criticalThreats = threats.filter(t => t.severity === "Critical").length;

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-x-hidden font-sans pb-10">
      {/* Top Progress Bar — always above everything */}
      <TopProgressBar />

      {/* Background nebulae */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-900/10 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-rose-900/10 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none -z-10" />

      <Navigation demoMode={demoMode} onDemoToggle={handleDemoToggle} />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {/* ── Layout ────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 w-full max-w-[1440px] mx-auto px-3 lg:px-8 py-6 gap-4 lg:gap-6">

        {/* ── Responsive Sidebar ────────────────────────────────────────── */}
        <aside className="hidden md:flex flex-col gap-1 shrink-0 w-12 lg:w-48 transition-all duration-300">
          {VIEWS.map(({ id, label, icon: Icon, shortcut }) => (
            <button
              key={id}
              onClick={() => setActiveView(id)}
              title={`${label} (Ctrl+${shortcut})`}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-xs font-mono uppercase tracking-widest transition-all text-left overflow-hidden group ${
                activeView === id
                  ? "bg-white/10 text-white border border-white/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${activeView === id ? "text-cyan-400" : "group-hover:text-slate-300"}`} />
              {/* Label hidden below lg breakpoint (icon-only mode) */}
              <span className="hidden lg:block truncate">{label}</span>
            </button>
          ))}
        </aside>

        {/* ── Main Content ─────────────────────────────────────────────── */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">

            {activeView === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <MetricsGrid totalThreats={totalThreats} criticalAlerts={criticalThreats} />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                  <div className="lg:col-span-7">
                    <ScannerPanels onScanTriggered={fetchThreats} />
                  </div>
                  <div className="lg:col-span-5">
                    <LiveThreatFeed threats={threats} />
                  </div>
                </div>
                <CorrelationGraph threats={threats} />
              </motion.div>
            )}

            {activeView === "sandbox" && (
              <motion.div
                key="sandbox"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <SandboxPanel onGraphUpdate={fetchThreats} />
              </motion.div>
            )}

            {activeView === "intel" && (
              <motion.div
                key="intel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <NewsFeedPanel />
              </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>

      {/* ── Fixed bottom ticker — always visible ──────────────────────── */}
      <NewsTickerBar demoMode={demoMode} />

      {/* react-hot-toast portal */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "rgba(15,23,42,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#e2e8f0",
            fontSize: "12px",
            fontFamily: "'JetBrains Mono', monospace",
            backdropFilter: "blur(8px)",
          },
        }}
      />
    </div>
  );
}

// ─── Root: wrap with providers ────────────────────────────────────────────────
export default function App() {
  return (
    <ErrorBoundary>
      <LoadingProvider>
        <AppInner />
      </LoadingProvider>
    </ErrorBoundary>
  );
}
