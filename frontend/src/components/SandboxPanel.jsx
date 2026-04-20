import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as d3 from "d3";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const TERMINAL_STEPS = [
  "[00:01] Initializing isolated Windows 10 VM...",
  "[00:03] Loading sample into analysis environment...",
  "[00:05] Monitoring process execution...",
  "[00:08] Capturing network traffic...",
  "[00:12] Analyzing registry modifications...",
  "[00:15] Generating behavioral report...",
];

const TACTIC_COLOR = {
  "initial-access": "bg-rose-900/40 text-rose-300 border-rose-600/50",
  execution: "bg-orange-900/40 text-orange-300 border-orange-600/50",
  persistence: "bg-amber-900/40 text-amber-300 border-amber-600/50",
  "privilege-escalation": "bg-yellow-900/40 text-yellow-300 border-yellow-600/50",
  "defense-evasion": "bg-violet-900/40 text-violet-300 border-violet-600/50",
  "credential-access": "bg-purple-900/40 text-purple-300 border-purple-600/50",
  discovery: "bg-sky-900/40 text-sky-300 border-sky-600/50",
  "lateral-movement": "bg-blue-900/40 text-blue-300 border-blue-600/50",
  collection: "bg-indigo-900/40 text-indigo-300 border-indigo-600/50",
  "command-and-control": "bg-cyan-900/40 text-cyan-300 border-cyan-600/50",
  exfiltration: "bg-teal-900/40 text-teal-300 border-teal-600/50",
  impact: "bg-red-900/40 text-red-300 border-red-600/50",
};

const SUSPICIOUS_PATHS = ["system32", "startup", "\\run\\", "\\currentversion\\run", "appdata\\roaming"];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const isSuspiciousPath = (path = "") =>
  SUSPICIOUS_PATHS.some((s) => path.toLowerCase().includes(s));

const Toast = ({ message, onDone }) => {
  useEffect(() => {
    const t = setTimeout(onDone, 2000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 right-6 z-[200] glassmorphism px-5 py-3 rounded-xl text-sm font-mono text-cyan-300 border border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
    >
      {message}
    </motion.div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Risk Score Circular Gauge (pure SVG)
// ─────────────────────────────────────────────────────────────────────────────
function RiskGauge({ score }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const fill = ((score || 0) / 100) * circ;
  const color =
    score > 75 ? "#f43f5e" : score > 45 ? "#f59e0b" : "#10b981";
  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#1e293b" strokeWidth="12" />
        <circle
          cx="70" cy="70" r={r} fill="none"
          stroke={color}
          strokeWidth="12"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ filter: `drop-shadow(0 0 8px ${color})`, transition: "stroke-dasharray 1.5s cubic-bezier(.4,0,.2,1)" }}
        />
        <text x="70" y="68" textAnchor="middle" fill="white" fontSize="22" fontWeight="bold" fontFamily="JetBrains Mono, monospace">
          {score}
        </text>
        <text x="70" y="86" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">
          / 100
        </text>
      </svg>
      <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mt-1">Risk Score</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// D3 Process Tree
// ─────────────────────────────────────────────────────────────────────────────
function ProcessTree({ processes }) {
  const svgRef = useRef(null);
  useEffect(() => {
    if (!svgRef.current || !processes?.length) return;
    d3.select(svgRef.current).selectAll("*").remove();

    const width = svgRef.current.clientWidth || 600;
    const height = Math.max(200, processes.length * 60 + 100);

    // Build a simple flat tree: first process is root, rest are children
    const root = d3.hierarchy({
      pid: processes[0]?.pid,
      name: processes[0]?.name,
      cmd: processes[0]?.cmd,
      children: processes.slice(1),
    });

    const treeLayout = d3.tree().size([width - 60, height - 80]);
    treeLayout(root);

    const svg = d3.select(svgRef.current)
      .attr("height", height)
      .style("background", "transparent");

    const g = svg.append("g").attr("transform", "translate(30, 40)");

    g.selectAll(".link")
      .data(root.links())
      .join("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", "rgba(34,211,238,0.25)")
      .attr("stroke-width", 1.5)
      .attr("d", d3.linkVertical().x(d => d.x).y(d => d.y));

    const node = g.selectAll(".node")
      .data(root.descendants())
      .join("g")
      .attr("class", "node")
      .attr("transform", d => `translate(${d.x},${d.y})`);

    node.append("circle")
      .attr("r", 7)
      .attr("fill", d => {
        const name = (d.data.name || "").toLowerCase();
        return name.includes("cmd") || name.includes("powershell") || name.includes("wscript")
          ? "#f43f5e" : "#22d3ee";
      })
      .attr("stroke", "#0f172a")
      .attr("stroke-width", 2)
      .style("filter", "url(#glow)");

    const defs = svg.append("defs");
    const gf = defs.append("filter").attr("id", "glow");
    gf.append("feGaussianBlur").attr("stdDeviation", "2").attr("result", "blur");
    const fm = gf.append("feMerge");
    fm.append("feMergeNode").attr("in", "blur");
    fm.append("feMergeNode").attr("in", "SourceGraphic");

    node.append("text")
      .attr("dy", -14)
      .attr("text-anchor", "middle")
      .attr("fill", "#e2e8f0")
      .attr("font-size", "11")
      .attr("font-family", "JetBrains Mono, monospace")
      .text(d => `[${d.data.pid}] ${d.data.name}`);

    node.append("text")
      .attr("dy", 22)
      .attr("text-anchor", "middle")
      .attr("fill", "#94a3b8")
      .attr("font-size", "9")
      .attr("font-family", "JetBrains Mono, monospace")
      .text(d => (d.data.cmd || "").slice(0, 40));

  }, [processes]);

  return (
    <div className="w-full overflow-x-auto">
      <svg ref={svgRef} className="w-full" style={{ minHeight: 200 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Result Tabs
// ─────────────────────────────────────────────────────────────────────────────
const TABS = ["Verdict", "Process Tree", "Network Activity", "File & Registry", "IOC Report"];

function ResultDashboard({ result, onAddToGraph }) {
  const [tab, setTab] = useState("Verdict");
  const [toast, setToast] = useState(null);
  const [addingGraph, setAddingGraph] = useState(false);

  const copyToClipboard = (text, msg = "Copied!") => {
    navigator.clipboard.writeText(text);
    setToast(msg);
  };

  const handleAddToGraph = async () => {
    setAddingGraph(true);
    const { ioc_summary, risk_score, verdict } = result;
    const severity = risk_score > 75 ? "Critical" : risk_score > 45 ? "High" : "Medium";
    const iocs = [
      ...(ioc_summary?.ips || []).map(v => ({ type: "ip", value: v, score: risk_score, severity })),
      ...(ioc_summary?.domains || []).map(v => ({ type: "domain", value: v, score: risk_score, severity })),
      ...(ioc_summary?.hashes || []).map(v => ({ type: "hash", value: v, score: risk_score, severity })),
    ];
    try {
      await fetch("http://localhost:8000/api/threats/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ iocs }),
      });
      setToast(`${iocs.length} IOCs sent to Threat Graph!`);
      onAddToGraph?.();
    } catch {
      setToast("Failed to push IOCs.");
    }
    setAddingGraph(false);
  };

  const verdictStyle = {
    malicious: "text-rose-400 border-rose-500/50 bg-rose-500/10 shadow-[0_0_30px_rgba(244,63,94,0.4)]",
    suspicious: "text-amber-400 border-amber-500/50 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.3)]",
    clean: "text-emerald-400 border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.3)]",
  }[result?.verdict] || "text-slate-400 border-slate-600";

  return (
    <div className="mt-6 glassmorphism rounded-xl overflow-hidden">
      {/* Tab Bar */}
      <div className="flex border-b border-white/10 bg-black/20 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-3 text-[10px] uppercase tracking-widest font-mono font-bold whitespace-nowrap transition-colors ${
              tab === t
                ? "text-cyan-400 border-b-2 border-cyan-400 bg-cyan-900/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* ── TAB A: Verdict ── */}
        {tab === "Verdict" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className={`border-2 rounded-2xl px-10 py-6 text-center ${verdictStyle}`}>
                {result?.verdict === "malicious" && (
                  <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping mx-auto mb-3" />
                )}
                <p className="text-4xl font-black uppercase tracking-[0.2em] font-mono">
                  {result?.verdict}
                </p>
                <p className="text-xs mt-2 opacity-70 font-mono">
                  Confidence: {((result?.confidence || 0) * 100).toFixed(0)}%
                </p>
              </div>
              <RiskGauge score={result?.risk_score} />
            </div>

            {/* MITRE Badges */}
            {result?.mitre_attack_techniques?.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
                  MITRE ATT&CK Techniques
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.mitre_attack_techniques.map((t, i) => (
                    <span
                      key={i}
                      title={t.tactic}
                      className={`text-[10px] font-mono px-3 py-1.5 border rounded-full uppercase tracking-wider ${
                        TACTIC_COLOR[t.tactic?.toLowerCase()] || "bg-slate-800 text-slate-300 border-slate-600"
                      }`}
                    >
                      {t.id} · {t.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Behavioral Summary */}
            <div className="bg-black/30 border border-white/10 rounded-xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
                Behavioral Summary
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">{result?.behavioral_summary}</p>
            </div>
          </motion.div>
        )}

        {/* ── TAB B: Process Tree ── */}
        {tab === "Process Tree" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-4">
              Execution Process Tree · {result?.processes_created?.length || 0} processes
            </p>
            {result?.processes_created?.length > 0 ? (
              <ProcessTree processes={result.processes_created} />
            ) : (
              <p className="text-slate-500 text-sm font-mono">No processes recorded.</p>
            )}
          </motion.div>
        )}

        {/* ── TAB C: Network Activity ── */}
        {tab === "Network Activity" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
                Network Connections
              </p>
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="bg-black/40 text-slate-400 text-[10px] uppercase tracking-widest">
                      {["Destination IP", "Port", "Protocol", "Domain"].map(h => (
                        <th key={h} className="px-4 py-3 text-left">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(result?.network_connections || []).map((c, i) => (
                      <tr key={i} className="border-t border-white/5 hover:bg-white/5 transition group">
                        <td className="px-4 py-3">
                          <button
                            onClick={() => copyToClipboard(c.dst_ip, `${c.dst_ip} copied & added to watchlist`)}
                            className="text-amber-400 hover:text-amber-300 hover:underline transition"
                            title="Click to copy & add to watchlist"
                          >
                            {c.dst_ip}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-slate-300">{c.port}</td>
                        <td className="px-4 py-3 text-cyan-400">{c.protocol}</td>
                        <td className="px-4 py-3 text-slate-400">{c.domain || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
                DNS Queries
              </p>
              <div className="flex flex-wrap gap-2">
                {(result?.dns_queries || []).map((q, i) => (
                  <span key={i} className="text-[11px] font-mono bg-black/40 border border-white/10 px-3 py-1.5 rounded-lg text-slate-300">
                    {q}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── TAB D: File & Registry ── */}
        {tab === "File & Registry" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
                  File Operations
                </p>
                <div className="space-y-2">
                  {(result?.file_operations || []).map((op, i) => {
                    const icons = { create: "📁", delete: "🗑️", modify: "✏️", read: "👁️" };
                    const hot = isSuspiciousPath(op.path);
                    return (
                      <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border text-xs font-mono ${hot ? "bg-rose-900/20 border-rose-600/30 text-rose-300" : "bg-black/20 border-white/5 text-slate-300"}`}>
                        <span className="text-base shrink-0">{icons[op.operation] || "📄"}</span>
                        <div className="min-w-0">
                          <span className={`uppercase text-[9px] tracking-widest font-bold ${hot ? "text-rose-400" : "text-slate-500"}`}>
                            {op.operation}
                          </span>
                          <p className="break-all mt-0.5">{op.path}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
                  Registry Changes
                </p>
                <div className="space-y-2">
                  {(result?.registry_changes || []).map((reg, i) => {
                    const hot = isSuspiciousPath(reg.key);
                    return (
                      <div key={i} className={`p-3 rounded-lg border text-xs font-mono ${hot ? "bg-rose-900/20 border-rose-600/30 text-rose-300" : "bg-black/20 border-white/5 text-slate-300"}`}>
                        <span className={`uppercase text-[9px] tracking-widest font-bold block mb-1 ${hot ? "text-rose-400" : "text-slate-500"}`}>
                          {reg.action}
                        </span>
                        <p className="break-all">{reg.key}</p>
                        {reg.value && <p className="text-slate-500 mt-1 break-all">= {reg.value}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── TAB E: IOC Report ── */}
        {tab === "IOC Report" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {["ips", "domains", "hashes"].map(kind => (
              <div key={kind}>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">{kind}</p>
                {(result?.ioc_summary?.[kind] || []).length === 0
                  ? <p className="text-slate-600 text-xs font-mono">None detected.</p>
                  : (result.ioc_summary[kind].map((ioc, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 group">
                      <span className="text-xs font-mono text-slate-300 break-all">{ioc}</span>
                      <button
                        onClick={() => copyToClipboard(ioc, "IOC copied!")}
                        className="ml-4 text-[9px] text-slate-500 hover:text-cyan-400 transition shrink-0 font-mono uppercase tracking-widest"
                      >
                        Copy
                      </button>
                    </div>
                  )))
                }
              </div>
            ))}

            <div className="flex flex-wrap gap-3 pt-4">
              <button
                onClick={() => {
                  const { ips = [], domains = [], hashes = [] } = result.ioc_summary || {};
                  copyToClipboard(
                    `IPs:\n${ips.join("\n")}\n\nDomains:\n${domains.join("\n")}\n\nHashes:\n${hashes.join("\n")}`,
                    "All IOCs copied!"
                  );
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-mono text-white uppercase tracking-widest transition"
              >
                Copy All IOCs
              </button>
              <button
                onClick={handleAddToGraph}
                disabled={addingGraph}
                className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 rounded-lg text-xs font-mono text-cyan-300 uppercase tracking-widest transition disabled:opacity-50 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]"
              >
                {addingGraph ? "Pushing..." : "Add to Threat Graph"}
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Progress / Terminal Screen
// ─────────────────────────────────────────────────────────────────────────────
function AnalysisProgress({ onComplete }) {
  const [lines, setLines] = useState([]);
  const [progress, setProgress] = useState(0);
  const stepRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (stepRef.current < TERMINAL_STEPS.length) {
        setLines(prev => [...prev, TERMINAL_STEPS[stepRef.current]]);
        stepRef.current++;
        setProgress((stepRef.current / TERMINAL_STEPS.length) * 100);
      } else {
        clearInterval(interval);
        setTimeout(onComplete, 600);
      }
    }, 900);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glassmorphism rounded-xl p-8 mt-6 space-y-6"
    >
      <div>
        <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-2">
          <span>Detonation Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-black/50 rounded-full border border-white/5 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-rose-500 to-rose-400 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ boxShadow: "0 0 12px rgba(244,63,94,0.6)" }}
          />
        </div>
      </div>

      <div className="bg-black/60 border border-white/5 rounded-xl p-5 font-mono text-xs min-h-[160px]">
        <AnimatePresence>
          {lines.map((line, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`mb-1.5 ${i === lines.length - 1 ? "text-cyan-400" : "text-slate-400"}`}
            >
              <span className="text-slate-600 mr-2">›</span>{line}
              {i === lines.length - 1 && (
                <span className="inline-block w-2 h-3.5 bg-cyan-400 ml-1 animate-pulse" />
              )}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest text-center">
        Analysis cannot be cancelled · Isolated environment active
      </p>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Submission Form
// ─────────────────────────────────────────────────────────────────────────────
function SubmissionForm({ onSubmit }) {
  const [inputTab, setInputTab] = useState("File");
  const [depth, setDepth] = useState("quick");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const handleSubmit = () => {
    if (inputTab === "URL" && !url.trim()) return;
    if (inputTab === "File" && !file) return;
    onSubmit({ file: inputTab === "File" ? file : null, url: inputTab === "URL" ? url : null, depth });
  };

  return (
    <div className="glassmorphism rounded-xl p-8 mt-6 space-y-8">
      {/* Input Type Toggle */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
          Sample Submission Vector
        </p>
        <div className="flex gap-1 bg-black/30 border border-white/10 rounded-lg p-1 w-fit">
          {["File", "URL"].map(t => (
            <button
              key={t}
              onClick={() => setInputTab(t)}
              className={`px-6 py-2 rounded text-xs font-mono uppercase tracking-widest transition ${
                inputTab === t ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      {inputTab === "File" ? (
        <div
          onDragEnter={() => setDragging(true)}
          onDragLeave={() => setDragging(false)}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); setFile(e.dataTransfer.files[0]); setDragging(false); }}
          className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 cursor-pointer
            ${dragging
              ? "border-rose-500 bg-rose-500/10 shadow-[0_0_30px_rgba(244,63,94,0.25)]"
              : file ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/15 hover:border-rose-500/40 hover:bg-rose-900/5"
            }`}
        >
          <p className="text-2xl mb-3">{file ? "✅" : "📦"}</p>
          <p className="text-sm text-slate-300 font-mono">
            {file ? file.name : "Drop binary, document, or archive here"}
          </p>
          <p className="text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-widest">
            {file ? `${(file.size / 1024).toFixed(1)} KB ready` : "Or click to browse"}
          </p>
          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setFile(e.target.files[0])} />
        </div>
      ) : (
        <input
          type="text"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="https://suspicious-domain.xyz/payload"
          className="w-full bg-black/40 border border-white/10 focus:border-rose-500/50 rounded-xl px-5 py-4 font-mono text-sm text-slate-200 outline-none transition"
        />
      )}

      {/* Depth Selector */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono mb-3">
          Analysis Depth
        </p>
        <div className="flex gap-4">
          {[
            { val: "quick", label: "Quick Scan", sub: "~30s" },
            { val: "deep", label: "Deep Analysis", sub: "~2min" },
          ].map(({ val, label, sub }) => (
            <label key={val} className={`flex items-center gap-3 px-5 py-3 border rounded-xl cursor-pointer transition ${depth === val ? "border-rose-500/50 bg-rose-500/5 text-white" : "border-white/10 text-slate-400 hover:border-white/20"}`}>
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${depth === val ? "border-rose-500" : "border-slate-600"}`}>
                {depth === val && <div className="w-2 h-2 rounded-full bg-rose-500" />}
              </div>
              <input type="radio" className="hidden" value={val} checked={depth === val} onChange={() => setDepth(val)} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider font-mono">{label}</p>
                <p className="text-[10px] text-slate-500 font-mono">{sub}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Warning + Detonate */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-[10px] text-amber-400/70 font-mono uppercase tracking-widest bg-amber-900/10 border border-amber-600/20 rounded-lg px-4 py-2.5">
          <span>⚠️</span>
          <span>File will be executed in isolated sandboxed environment</span>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full py-5 bg-rose-600 hover:bg-rose-500 active:scale-[0.99] rounded-xl text-white font-black text-xl uppercase tracking-[0.3em] transition-all duration-200
            shadow-[0_0_30px_rgba(244,63,94,0.5)] hover:shadow-[0_0_50px_rgba(244,63,94,0.7)]"
        >
          ⚡ DETONATE
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Root Sandbox Panel
// ─────────────────────────────────────────────────────────────────────────────
export function SandboxPanel({ onGraphUpdate }) {
  const [phase, setPhase] = useState("form"); // form | analyzing | results
  const [result, setResult] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  const handleSubmit = (payload) => {
    setPendingPayload(payload);
    setPhase("analyzing");
  };

  const handleAnalysisComplete = async () => {
    if (!pendingPayload) return;
    const { file, url, depth } = pendingPayload;
    try {
      const formData = new FormData();
      formData.append("analysis_depth", depth);
      if (file) formData.append("file", file);
      if (url) formData.append("url", url);

      const res = await fetch("http://localhost:8000/api/sandbox/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.status === "success") {
        setResult(data.data);
        setPhase("results");
      } else {
        setPhase("form");
      }
    } catch {
      setPhase("form");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-white">
            Sandbox <span className="text-rose-400">Detonation</span> Chamber
          </h1>
          <p className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">
            Isolated behaviour analysis · Windows 10 VM Simulation
          </p>
        </div>
        {phase !== "form" && (
          <button
            onClick={() => { setPhase("form"); setResult(null); }}
            className="text-[10px] font-mono text-slate-400 hover:text-white uppercase tracking-widest border border-white/10 hover:border-white/20 px-4 py-2 rounded-lg transition"
          >
            New Analysis
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {phase === "form" && (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SubmissionForm onSubmit={handleSubmit} />
          </motion.div>
        )}
        {phase === "analyzing" && (
          <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnalysisProgress onComplete={handleAnalysisComplete} />
          </motion.div>
        )}
        {phase === "results" && result && (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ResultDashboard result={result} onAddToGraph={onGraphUpdate} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
