import { Component } from "react";
import { ShieldAlert, RotateCcw } from "lucide-react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("[GuardianAI] Component crash caught:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <div className="glassmorphism rounded-2xl p-10 max-w-lg w-full text-center space-y-6 border border-rose-500/30 shadow-[0_0_40px_rgba(244,63,94,0.15)]">
          <div className="flex justify-center">
            <div className="relative">
              <ShieldAlert className="w-16 h-16 text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.7)]" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full animate-ping" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-black uppercase tracking-[0.15em] text-white">
              Critical Module Failure
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              GuardianAI encountered an unhandled error. The system is self-healing.
            </p>
            {this.state.error && (
              <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-left mt-4">
                <p className="text-[10px] uppercase tracking-widest text-rose-400 font-mono mb-2">Stack Trace</p>
                <p className="text-[11px] font-mono text-slate-400 break-all leading-relaxed">
                  {this.state.error.message}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 mx-auto px-8 py-3 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 rounded-xl text-sm font-mono uppercase tracking-widest text-rose-300 transition-all hover:shadow-[0_0_20px_rgba(244,63,94,0.3)]"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Module
          </button>
        </div>
      </div>
    );
  }
}
