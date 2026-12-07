import React from "react";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: string;
  colorClass: string;
} {
  if (!password) {
    return { score: 0, label: "Enter password", colorClass: "bg-[#262626]" };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { score: 1, label: "Weak", colorClass: "bg-red-500" };
  }
  if (score === 2) {
    return { score: 2, label: "Fair", colorClass: "bg-amber-400" };
  }
  if (score === 3) {
    return { score: 3, label: "Good", colorClass: "bg-[#9BE000]" };
  }
  return { score: 4, label: "Strong", colorClass: "bg-[#B6FF00]" };
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  password,
}) => {
  const { score, label, colorClass } = evaluatePasswordStrength(password);

  return (
    <div className="mt-2 space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-200",
              score >= level ? colorClass : "bg-[#262626]"
            )}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#A1A1AA]">Password strength</span>
        <span
          className={cn(
            "font-mono font-medium",
            score >= 3
              ? "text-[#B6FF00]"
              : score === 2
                ? "text-amber-400"
                : score === 1
                  ? "text-red-400"
                  : "text-[#71717A]"
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
};

