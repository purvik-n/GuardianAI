import { useEffect, useRef, useState, useCallback } from "react";
import * as d3 from "d3";
import { motion, AnimatePresence } from "framer-motion";

export function CorrelationGraph({ threats = [] }) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, data: null });
  const [containerWidth, setContainerWidth] = useState(0);

  // ResizeObserver: refire D3 render when container width changes (tablet/resize support)
  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver(entries => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    obs.observe(containerRef.current);
    setContainerWidth(containerRef.current.clientWidth);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;
    d3.select(svgRef.current).selectAll("*").remove();

    const width = containerRef.current.clientWidth || containerWidth || 600;
    const height = 400;

    const nodes = [];
    const links = [];

    // Core System Node
    nodes.push({ id: "GuardianAI", group: "core", radius: 25, type: "SYSTEM", score: 0 });
    
    // Ingestion Engines
    const engines = ["file", "phish", "logs"];
    engines.forEach(eng => {
       const engId = `Engine::${eng}`;
       nodes.push({ id: engId, group: "engine", radius: 15, type: "ENGINE", score: 0 });
       links.push({ source: "GuardianAI", target: engId, value: 3 });
    });

    // Populate threat clusters
    const uniqueThreats = new Set();
    threats.forEach(t => {
      const tId = t.source;
      if (!uniqueThreats.has(tId)) {
         uniqueThreats.add(tId);
         nodes.push({
             id: tId,
             group: "threat",
             radius: Math.max(5, (t.score / 100) * 15),
             type: t.source_type.toUpperCase(),
             score: t.score,
             severity: t.severity
         });
         
         const eSource = `Engine::${t.source_type}`;
         links.push({ source: eSource, target: tId, value: 1 });
      }
    });

    const svg = d3.select(svgRef.current)
        .attr("viewBox", [0, 0, width, height])
        .style("background", "transparent");

    // Establish the cinematic edge glow filter
    const defs = svg.append("defs");
    const filter = defs.append("filter")
        .attr("id", "glow")
        .attr("x", "-50%").attr("y", "-50%").attr("width", "200%").attr("height", "200%");
    filter.append("feGaussianBlur")
        .attr("stdDeviation", "2.5")
        .attr("result", "blur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "blur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id(d => d.id).distance(70))
        .force("charge", d3.forceManyBody().strength(-180))
        .force("center", d3.forceCenter(width / 2, height / 2))
        .force("collide", d3.forceCollide().radius(d => d.radius + 8));

    // Render edges
    const link = svg.append("g")
        .attr("stroke-opacity", 0.3)
        .selectAll("line")
        .data(links)
        .join("line")
        .attr("stroke", "#22d3ee") // default neon cyan glow
        .attr("stroke-width", d => Math.sqrt(d.value))
        .style("filter", "url(#glow)");

    // Determine node tinting mapping to severity
    const getNodeColor = (d) => {
        if (d.group === 'core') return '#ffffff';
        if (d.group === 'engine') return '#22d3ee'; // cyan
        if (d.severity === 'Critical') return '#f43f5e'; // rose red
        if (d.severity === 'High') return '#f59e0b'; // amber
        if (d.severity === 'Medium') return '#fbbf24'; // yellow
        return '#38bdf8'; // sky base
    };

    // Render correlation nodes
    const node = svg.append("g")
        .attr("stroke", "#fff")
        .attr("stroke-width", 0.5)
        .selectAll("circle")
        .data(nodes)
        .join("circle")
        .attr("r", d => d.radius)
        .attr("fill", getNodeColor)
        .style("filter", "url(#glow)")
        .call(drag(simulation));

    // Build hash mapping for fast cluster traversal
    const linkedByIndex = {};
    links.forEach(d => {
        linkedByIndex[`${d.source.index},${d.target.index}`] = 1;
    });
    const isConnected = (a, b) => {
        return linkedByIndex[`${a.index},${b.index}`] || linkedByIndex[`${b.index},${a.index}`] || a.index === b.index;
    };

    // Implements dimming interaction & fluid tooltip positioning
    node.on("mouseover", (event, d) => {
        node.style("opacity", o => isConnected(d, o) ? 1 : 0.1);
        link.style("opacity", o => o.source.index === d.index || o.target.index === d.index ? 0.8 : 0.1)
            .attr("stroke", o => o.source.index === d.index || o.target.index === d.index ? getNodeColor(d) : "#22d3ee");
        
        const containerRect = containerRef.current.getBoundingClientRect();
        setTooltip({
            visible: true,
            x: event.clientX - containerRect.left,
            y: event.clientY - containerRect.top,
            data: d
        });
    })
    .on("mouseout", () => {
        node.style("opacity", 1);
        link.style("opacity", 0.3).attr("stroke", "#22d3ee");
        setTooltip(t => ({ ...t, visible: false }));
    });

    simulation.on("tick", () => {
        // Enforce boundary retention mapping
        node
            .attr("cx", d => d.x = Math.max(d.radius, Math.min(width - d.radius, d.x)))
            .attr("cy", d => d.y = Math.max(d.radius, Math.min(height - d.radius, d.y)));
            
        link
            .attr("x1", d => d.source.x)
            .attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x)
            .attr("y2", d => d.target.y);
    });

    function drag(simulation) {
        function dragstarted(event) {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          event.subject.fx = event.subject.x;
          event.subject.fy = event.subject.y;
        }
        function dragged(event) {
          event.subject.fx = event.x;
          event.subject.fy = event.y;
        }
        function dragended(event) {
          if (!event.active) simulation.alphaTarget(0);
          event.subject.fx = null;
          event.subject.fy = null;
        }
        return d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended);
    }
    
    return () => {
        simulation.stop();
    };
  }, [threats, containerWidth]);

  return (
    <div ref={containerRef} className="glassmorphism rounded-xl h-[400px] w-full relative group mt-10">
      <div className="absolute top-5 left-5 z-10 pointer-events-none">
        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            Threat Correlation Map
        </h2>
        <p className="text-[10px] text-slate-400 font-mono tracking-widest mt-1 ml-4">Live D3.js Force Simulation Cluster Overview</p>
      </div>
      
      {/* Transparent D3 Canvas injected here */}
      <svg ref={svgRef} className="w-full h-full bg-transparent overflow-hidden rounded-xl cursor-crosshair" />
      
      <AnimatePresence>
        {tooltip.visible && tooltip.data && tooltip.data.group !== 'core' && tooltip.data.group !== 'engine' && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute z-50 pointer-events-none glassmorphism p-4 border border-white/20 shadow-2xl rounded-xl bg-slate-950/90 min-w-[200px] max-w-[300px]"
            style={{ left: tooltip.x + 20, top: tooltip.y - 20 }}
          >
            <div className="flex items-center gap-2 mb-2">
                 <div className={`w-2 h-2 rounded-full ${tooltip.data.severity === 'Critical' ? 'bg-rose-500 animate-pulse' : tooltip.data.severity === 'High' ? 'bg-amber-400' : 'bg-cyan-400'}`}></div>
                 <p className="text-[10px] uppercase font-bold text-white tracking-widest font-mono shrink-0">{tooltip.data.type || 'Entity'}</p>
            </div>
            
            <p className="text-xs font-mono text-slate-300 break-all mb-4 leading-relaxed">{tooltip.data.id}</p>
            
            {tooltip.data.score && (
                <div className="flex justify-between items-center bg-black/40 rounded p-2 border border-white/10 shadow-inner mt-2">
                    <span className="text-[10px] uppercase text-slate-500 font-bold tracking-[0.1em]">Severity Score</span>
                    <span className="text-xs font-mono font-bold text-white text-right">{tooltip.data.score}/100</span>
                </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
