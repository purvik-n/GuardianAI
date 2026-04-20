import { motion, AnimatePresence } from "framer-motion";
import { X, Command } from "lucide-react";

const SHORTCUTS = [
  { keys: ["Ctrl", "1–3"], action: "Switch sidebar tab" },
  { keys: ["Ctrl", "S"],   action: "Open Sandbox panel" },
  { keys: ["Ctrl", "N"],   action: "Open Threat Intel feed" },
  { keys: ["?"],           action: "Toggle this help modal" },
  { keys: ["Esc"],         action: "Close any open modal" },
];

export function HelpModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[2000]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[2001] w-full max-w-md"
          >
            <div className="glassmorphism rounded-2xl border border-white/15 shadow-2xl p-8 space-y-6">
              {/* Header */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Command className="w-5 h-5 text-cyan-400" />
                  <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
                    Keyboard Shortcuts
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="text-slate-400 hover:text-white transition p-1 rounded-lg hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Shortcut List */}
              <div className="space-y-3">
                {SHORTCUTS.map(({ keys, action }, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-sm text-slate-300">{action}</span>
                    <div className="flex items-center gap-1">
                      {keys.map((k, j) => (
                        <span key={j} className="inline-block px-2.5 py-1 text-[10px] font-mono font-bold bg-white/10 border border-white/15 rounded text-cyan-300 uppercase tracking-wider">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest text-center pt-2">
                Press <span className="text-cyan-400">?</span> or <span className="text-cyan-400">Esc</span> to dismiss
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
