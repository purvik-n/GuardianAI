import { AlertTriangle, Info, ShieldAlert, Activity, FileDown, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export function LiveThreatFeed({ threats = [] }) {
  const [loadingReportId, setLoadingReportId] = useState(null);

  const getSeverityStyles = (severity) => {
    switch(severity) {
      case "Critical": return "bg-rose-500/10 border-rose-500/50 text-rose-400 shadow-glow-critical z-10 relative";
      case "High": return "bg-amber-500/10 border-amber-500/40 text-amber-400 shadow-glow-high";
      case "Medium": return "bg-yellow-400/5 border-yellow-400/30 text-yellow-300";
      default: return "bg-cyan-400/5 border-cyan-400/30 text-cyan-300";
    }
  };

  const IconFor = (severity) => {
    if (severity === "Critical") return <ShieldAlert className="w-5 h-5 flex-shrink-0 drop-shadow-[0_0_5px_currentColor]" />;
    if (severity === "High" || severity === "Medium") return <AlertTriangle className="w-5 h-5 flex-shrink-0" />;
    return <Info className="w-5 h-5 flex-shrink-0" />;
  };

  const generateReport = async (threatId) => {
    setLoadingReportId(threatId);
    try {
      const response = await fetch(`http://localhost:8000/api/reports/download/${threatId}`);
      if (!response.ok) throw new Error("Failed to generate report");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GuardianAI_Report_${threatId.substring(0,8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Report generation failed:", error);
    } finally {
      setLoadingReportId(null);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glassmorphism rounded-xl h-full max-h-[700px] flex flex-col overflow-hidden"
    >
      <div className="p-4 md:p-5 border-b border-white/10 bg-black/20 flex justify-between items-center backdrop-blur-md shrink-0">
        <h2 className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-white">Live Operations Feed</h2>
        <div className="flex items-center gap-2">
           <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></div>
           <span className="text-[9px] md:text-[10px] text-cyan-400 px-2 py-1 bg-cyan-900/30 rounded uppercase tracking-widest font-mono border border-cyan-500/30 whitespace-nowrap">Sync: :8000</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 relative scroll-smooth thin-scrollbar min-h-0">
        <AnimatePresence>
          {threats.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full text-slate-500 opacity-50 space-y-6"
            >
              <Activity className="w-16 h-16 drop-shadow-lg" />
              <p className="text-xs uppercase tracking-[0.2em] font-mono text-center px-4">Sensors Clear. Awaiting Node Input.</p>
            </motion.div>
          ) : (
            threats.map((threat) => (
              <motion.div 
                key={threat.id}
                initial={{ opacity: 0, scale: 0.95, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className={`p-4 md:p-5 rounded-lg border-l-4 border-y border-r border-y-white/5 border-r-white/5 backdrop-blur-sm ${getSeverityStyles(threat.severity)} hover:bg-white/5 transition-all duration-300`}
              >
                <div className="flex items-start gap-4">
                  <div className="bg-black/30 p-2 rounded-md border border-white/5 shadow-inner mt-1">
                      {IconFor(threat.severity)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between items-center mb-1 gap-2">
                      <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] text-white shrink-0">{threat.source_type}</span>
                      <span className="text-[9px] md:text-[10px] opacity-70 font-mono bg-black/40 px-2 py-0.5 rounded border border-white/10 whitespace-nowrap">{new Date(threat.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-xs md:text-sm text-slate-300 break-all font-mono mt-2 leading-relaxed" title={threat.source}>{threat.source}</p>
                    
                    <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                           <div className="w-24 h-1.5 bg-black/50 rounded-full overflow-hidden border border-white/5 shrink-0">
                               <div className={`h-full ${threat.score > 85 ? 'bg-rose-500' : threat.score > 60 ? 'bg-amber-400' : 'bg-cyan-400'}`} style={{ width: `${threat.score}%` }}></div>
                           </div>
                           <p className="text-[9px] md:text-[10px] opacity-90 font-mono tracking-widest uppercase truncate">Score: {threat.score}/100</p>
                      </div>
                      
                      {/* Generates Incident Report directly interacting with FastAPI RPA engine */}
                      <button 
                        onClick={() => generateReport(threat.id)}
                        disabled={loadingReportId === threat.id}
                        className="bg-white/5 hover:bg-white/10 active:bg-white/5 border border-white/10 flex items-center justify-center gap-2 px-3 py-1.5 rounded transition-all shrink-0 w-full md:w-auto mt-2 md:mt-0"
                      >
                         {loadingReportId === threat.id ? (
                           <>
                             <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                             <span className="text-[9px] md:text-[10px] font-mono tracking-widest text-cyan-400 uppercase">Generating...</span>
                           </>
                         ) : (
                           <>
                             <FileDown className="w-3.5 h-3.5 text-white/70" />
                             <span className="text-[9px] md:text-[10px] font-mono tracking-widest text-slate-300 uppercase">Extract Report</span>
                           </>
                         )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
