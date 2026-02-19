"use client";

interface AuroraProps {
  className?: string;
  color1?: string;
  color2?: string;
  color3?: string;
}

export default function Aurora({
  className = "",
  color1 = "rgba(99, 102, 241, 0.3)",
  color2 = "rgba(139, 92, 246, 0.2)",
  color3 = "rgba(59, 130, 246, 0.2)",
}: AuroraProps) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="absolute -top-1/2 -left-1/2 h-[200%] w-[200%] animate-spin"
        style={{
          background: `conic-gradient(from 0deg, transparent, ${color1}, transparent, ${color2}, transparent, ${color3}, transparent)`,
          animationDuration: "15s",
          filter: "blur(80px)",
          opacity: 0.6,
        }}
      />
    </div>
  );
}
