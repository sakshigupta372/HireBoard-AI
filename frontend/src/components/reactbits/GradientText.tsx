"use client";

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  from?: string;
  via?: string;
  to?: string;
  animate?: boolean;
}

export default function GradientText({
  children,
  className = "",
  from = "#6366f1",
  via = "#8b5cf6",
  to = "#a78bfa",
  animate = true,
}: GradientTextProps) {
  return (
    <span
      className={`bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, ${from}, ${via}, ${to}, ${from})`,
        backgroundSize: animate ? "200% auto" : "100% auto",
        animation: animate ? "gradient-shift 3s linear infinite" : "none",
      }}
    >
      {children}
    </span>
  );
}
