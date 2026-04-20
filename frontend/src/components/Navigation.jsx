import { Shield, Zap } from "lucide-react";
import { motion } from "framer-motion";

export function Navigation({ demoMode, onDemoToggle }) {
  return (
    <motion.nav
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full glassmorphism flex justify-between items-center px-6 lg:px-8 py-4 sticky top-0 z-50 rounded-b-xl border-t-0"
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          <Shield className="text-cyan-400 w-8 h-8 drop-shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
        </motion.div>
        <h1 className="text-xl font-bold tracking-[0.2em] text-slate-100 uppercase">
          Guardian<span className="text-cyan-400 font-normal">AI</span>
        </h1>

        {/* Demo Mode Badge */}
        {demoMode && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 bg-amber-500/15 border border-amber-500/40 text-amber-300 rounded-full"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            DEMO MODE ACTIVE
          </motion.span>
        )}
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-4">
        {/* Demo Toggle */}
        <button
          onClick={onDemoToggle}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-mono uppercase tracking-widest border transition-all ${
            demoMode
              ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/20"
              : "bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/20"
          }`}
        >
          <Zap className={`w-3 h-3 ${demoMode ? "text-amber-400" : ""}`} />
          {demoMode ? "Exit Demo" : "Demo Mode"}
        </button>

        {/* Help hint */}
        <span className="hidden md:flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
          Press <kbd className="px-1.5 py-0.5 bg-white/10 border border-white/15 rounded text-[9px] font-bold text-cyan-300">?</kbd> for shortcuts
        </span>

        {/* Live status */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse drop-shadow-[0_0_8px_rgba(52,211,153,1)]" />
          <span className="hidden sm:block text-[10px] uppercase tracking-[0.15em] text-slate-400 font-mono">
            Online
          </span>
        </div>
      </div>
    </motion.nav>
  );
}
