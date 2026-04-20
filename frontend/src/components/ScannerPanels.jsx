import { useState } from "react";
import { UploadCloud, Link as LinkIcon, FileText } from "lucide-react";
import { motion } from "framer-motion";

export function ScannerPanels({ onScanTriggered }) {
  const [url, setUrl] = useState("");
  const [loadingType, setLoadingType] = useState(null);

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoadingType(type);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const endpoint = type === 'file' ? '/api/scan/file' : '/api/scan/logs';
      const res = await fetch(`http://localhost:8000${endpoint}`, {
        method: "POST",
        body: formData
      });
      await res.json();
      onScanTriggered(); 
    } catch (err) {
      console.error(err);
    }
    setLoadingType(null);
  };

  const handleUrlScan = async () => {
    if (!url.trim()) return;
    setLoadingType('url');
    try {
      const res = await fetch(`http://localhost:8000/api/scan/phish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      await res.json();
      onScanTriggered();
      setUrl("");
    } catch (err) {
      console.error(err);
    }
    setLoadingType(null);
  };

  const containerVariants = {
      hidden: { opacity: 0 },
      show: {
          opacity: 1,
          transition: { staggerChildren: 0.15, delayChildren: 0.3 }
      }
  };

  const itemVariants = {
      hidden: { opacity: 0, x: -20 },
      show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* File Dropzone */}
      <motion.div variants={itemVariants} className="glassmorphism rounded-xl p-8 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-white mb-5 flex items-center gap-3">
          <UploadCloud className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" /> Payload Inspection Unit
        </h2>
        <div className="border border-dashed border-white/20 hover:border-cyan-400/50 hover:bg-cyan-900/10 rounded-xl p-10 text-center transition-all duration-300 flex flex-col items-center cursor-pointer relative bg-black/20">
          <UploadCloud className="w-12 h-12 text-slate-400 mb-4 group-hover:scale-110 transition-transform duration-300" />
          <p className="text-xs uppercase tracking-widest text-slate-300 font-semibold">Drop Binary / Hash Specimen</p>
          <p className="text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-widest">VirusTotal Link Established</p>
          {loadingType === 'file' && <p className="text-[10px] text-cyan-400 mt-4 animate-pulse font-mono tracking-[0.2em]">ENGAGING HASH SIGNATURE...</p>}
          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e, 'file')} />
        </div>
      </motion.div>

      {/* Log Analyzer */}
      <motion.div variants={itemVariants} className="glassmorphism rounded-xl p-8 overflow-hidden relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-white mb-5 flex items-center gap-3">
          <FileText className="w-5 h-5 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" /> Log Telemetry Ingestion
        </h2>
        <div className="border border-white/10 hover:border-emerald-500/40 hover:bg-emerald-900/10 bg-black/30 rounded-xl p-6 text-center cursor-pointer transition-all duration-300 relative group-hover:shadow-[0_0_15px_rgba(52,211,153,0.1)]">
          <p className="text-xs uppercase tracking-widest text-slate-300 font-semibold font-mono">Upload Raw .LOG streams</p>
          {loadingType === 'log' && <p className="text-[10px] text-emerald-400 mt-3 animate-pulse font-mono tracking-[0.2em]">CALCULATING ISOLATION FOREST...</p>}
          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e, 'log')} />
        </div>
      </motion.div>

      {/* URL/Phish Scanner */}
      <motion.div variants={itemVariants} className="glassmorphism rounded-xl p-8 relative overflow-hidden group">
         <div className="absolute inset-0 bg-gradient-to-r from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
         <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-white mb-5 flex items-center gap-3">
          <LinkIcon className="w-5 h-5 text-rose-400 drop-shadow-[0_0_8px_rgba(251,113,133,0.8)]" /> Deep Phish Interrogator
        </h2>
        <div className="flex gap-4">
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="E.g., http://suspicious-node.xyz" 
            className="flex-1 bg-black/40 border border-white/10 hover:border-white/20 rounded-lg px-5 py-3 text-sm font-mono text-slate-200 outline-none focus:border-rose-500/50 focus:shadow-[0_0_10px_rgba(244,63,94,0.2)] transition-all"
          />
          <button 
            onClick={handleUrlScan}
            disabled={loadingType === 'url'}
            className="bg-rose-600 hover:bg-rose-500 text-white border border-rose-400/50 px-8 py-3 rounded-lg text-xs font-bold transition-all uppercase tracking-[0.2em] disabled:opacity-50 hover:shadow-[0_0_15px_rgba(244,63,94,0.5)] active:scale-95"
          >
            {loadingType === 'url' ? 'SCANNING' : 'EXECUTE'}
          </button>
        </div>
      </motion.div>

    </motion.div>
  );
}
