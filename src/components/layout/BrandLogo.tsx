import React from "react";
import { Link } from "react-router-dom";
import { Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  to = "/",
  compact = false,
  className,
}) => {
  return (
    <Link
      to={to}
      className={cn(
        "group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]/60 rounded-lg",
        className
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B6FF00]/35 bg-[#121212] text-[#B6FF00] shadow-[0_0_20px_rgba(182,255,0,0.12)] transition-transform duration-200 group-hover:scale-105">
        <Cpu className="h-4.5 w-4.5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-bold tracking-tight text-white">
            AIDS <span className="text-[#B6FF00]">WALE</span>
          </span>
          <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
            AI &amp; Data Science
          </span>
        </span>
      )}
    </Link>
  );
};

