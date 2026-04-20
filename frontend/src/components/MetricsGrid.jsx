import { Activity, ShieldAlert, Cpu } from "lucide-react";
import { motion } from "framer-motion";

export function MetricsGrid({ totalThreats, criticalAlerts }) {
  const metrics = [
    { label: "Active Monitored Nodes", value: "1,024", icon: Cpu, color: "text-cyan-400", bgGlow: "group-hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]" },
    { label: "Total Neutralized", value: totalThreats || "0", icon: Activity, color: "text-emerald-400", bgGlow: "group-hover:shadow-[0_0_20px_rgba(52,211,153,0.2)]" },
    { label: "Critical Incidents", value: criticalAlerts || "0", icon: ShieldAlert, color: "text-rose-500", bgGlow: "group-hover:shadow-[0_0_20px_rgba(244,63,94,0.3)]" }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10 mt-6"
    >
      {metrics.map((m, i) => (
        <motion.div 
          key={i} 
          whileHover={{ y: -5, scale: 1.02 }}
          className={`glassmorphism p-8 rounded-xl flex items-center justify-between group transition-all duration-300 relative overflow-hidden ${m.bgGlow}`}
        >
          {/* Subtle background glow effect on hover */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition duration-500 rounded-xl pointer-events-none"></div>
          
          <div className="z-10">
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-2 font-semibold font-mono">{m.label}</p>
            <h3 className="text-4xl font-bold text-white drop-shadow-md font-mono">{m.value}</h3>
          </div>
          <motion.div
            whileHover={{ rotate: 10, scale: 1.1 }}
            className="z-10"
          >
            <m.icon className={`w-12 h-12 ${m.color} opacity-90 drop-shadow-[0_0_8px_currentColor]`} />
          </motion.div>
        </motion.div>
      ))}
    </motion.div>
  );
}
