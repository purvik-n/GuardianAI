import { useLoading } from "../context/LoadingContext";

export function TopProgressBar() {
  const { active, progress } = useLoading();

  if (!active && progress === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        height: "2px",
        zIndex: 99999,
        background: "transparent",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress}%`,
          background: "#00ff88",
          boxShadow: "0 0 8px rgba(0,255,136,0.8), 0 0 20px rgba(0,255,136,0.4)",
          transition: progress === 100
            ? "width 0.15s ease-out"
            : "width 0.25s ease-out",
          borderRadius: "0 2px 2px 0",
        }}
      />
    </div>
  );
}
