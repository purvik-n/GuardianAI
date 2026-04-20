import { useState, useEffect, useCallback } from "react";
import { RefreshCw, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API = "http://localhost:8000/api/news/feed";

const SOURCE_META = {
  "The Hacker News":   { short: "THN",  border: "border-l-rose-500",   badge: "bg-rose-500/20 text-rose-300 border-rose-500/40" },
  "Bleeping Computer": { short: "BC",   border: "border-l-amber-500",  badge: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  "Dark Reading":      { short: "DR",   border: "border-l-violet-500", badge: "bg-violet-500/20 text-violet-300 border-violet-500/40" },
};

const FILTERS = ["All", "The Hacker News", "Bleeping Computer", "Dark Reading"];

function timeAgo(isoString) {
  if (!isoString) return "Just now";
  const diff = (Date.now() - new Date(isoString).getTime()) / 1000;
  if (diff < 60)       return `${Math.floor(diff)}s ago`;
  if (diff < 3600)     return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)    return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ── Skeleton Card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="glassmorphism rounded-xl p-5 border-l-4 border-l-slate-700 space-y-3 animate-pulse">
      <div className="h-3 w-16 bg-white/10 rounded" />
      <div className="h-4 bg-white/10 rounded w-full" />
      <div className="h-4 bg-white/10 rounded w-4/5" />
      <div className="h-3 bg-white/5 rounded w-full mt-1" />
      <div className="h-3 bg-white/5 rounded w-3/4" />
      <div className="flex justify-between mt-2">
        <div className="h-3 w-20 bg-white/5 rounded" />
        <div className="h-3 w-16 bg-white/5 rounded" />
      </div>
    </div>
  );
}

// ── News Card ─────────────────────────────────────────────────────────────────
function NewsCard({ article }) {
  const meta = SOURCE_META[article.source] || {
    short: "SRC",
    border: "border-l-slate-500",
    badge: "bg-slate-500/20 text-slate-300 border-slate-500/40",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glassmorphism rounded-xl p-5 border-l-4 ${meta.border} flex flex-col gap-3 hover:bg-white/[0.04] transition-all duration-300 group`}
    >
      {/* Source badge + time */}
      <div className="flex items-center justify-between">
        <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${meta.badge}`}>
          {meta.short}
        </span>
        <span className="text-[10px] text-slate-500 font-mono">{timeAgo(article.published)}</span>
      </div>

      {/* Title */}
      <h3 className="text-sm font-semibold text-slate-100 leading-snug line-clamp-2 group-hover:text-white transition-colors">
        {article.title}
      </h3>

      {/* Summary — 2-line clamp */}
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{article.summary}</p>

      {/* Footer */}
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-slate-500 hover:text-cyan-400 transition-colors mt-auto pt-1 w-fit"
      >
        Read More <ExternalLink className="w-3 h-3" />
      </a>
    </motion.div>
  );
}

// ── Main Panel ────────────────────────────────────────────────────────────────
export function NewsFeedPanel() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");

  const fetchNews = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetch(API);
      const data = await res.json();
      if (data.status === "success") setArticles(data.data);
    } catch {
      // keep stale data if refetch fails
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const filtered =
    activeFilter === "All" ? articles : articles.filter((a) => a.source === activeFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-white">
            Threat <span className="text-cyan-400">Intelligence</span> Feed
          </h1>
          <p className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">
            Live RSS · THN · Bleeping Computer · Dark Reading
          </p>
        </div>

        <button
          onClick={() => fetchNews(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2.5 glassmorphism rounded-xl text-xs font-mono uppercase tracking-widest text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-all disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-cyan-400" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 flex-wrap bg-black/20 border border-white/10 rounded-xl p-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-2 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all ${
              activeFilter === f
                ? "bg-white/10 text-white"
                : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
            }`}
          >
            {f === "The Hacker News" ? "THN" : f === "Bleeping Computer" ? "Bleeping" : f === "Dark Reading" ? "DarkRead" : f}
          </button>
        ))}
        <span className="ml-auto text-[10px] text-slate-600 font-mono self-center pr-2">
          {filtered.length} articles
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <AnimatePresence mode="wait">
          {loading ? (
            // Skeleton state
            Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)
          ) : filtered.length === 0 ? (
            <div className="col-span-full text-center text-slate-500 font-mono text-sm py-20">
              No articles found for this source.
            </div>
          ) : (
            filtered.map((article, i) => (
              <NewsCard key={`${article.url}-${i}`} article={article} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
