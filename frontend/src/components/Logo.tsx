"use client";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  dark?: boolean;
}

const SIZES = {
  sm: { text: "text-base", sub: "text-[7px] tracking-[0.12em]" },
  md: { text: "text-xl", sub: "text-[8px] tracking-[0.14em]" },
  lg: { text: "text-2xl", sub: "text-[9px] tracking-[0.15em]" },
  xl: { text: "text-4xl sm:text-5xl", sub: "text-[11px] sm:text-xs tracking-[0.18em]" },
};

export default function Logo({ size = "md", className = "", dark = false }: LogoProps) {
  const s = SIZES[size];
  const base = dark ? "text-white" : "text-gray-900 dark:text-white";

  return (
    <div className={`flex flex-col leading-none ${className}`}>
      <span className={`${s.text} font-bold tracking-tight ${base}`}>
        Hire<span className="text-brand-500">Board</span>
      </span>
      <span className={`${s.sub} font-semibold uppercase ${dark ? "text-brand-400" : "text-brand-500 dark:text-brand-400"}`}>
        AI Platform
      </span>
    </div>
  );
}
