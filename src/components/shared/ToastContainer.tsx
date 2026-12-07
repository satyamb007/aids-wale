import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/utils";

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = usePlatform();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "error"
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-3 rounded-xl border bg-[#121212]/95 p-4 shadow-2xl backdrop-blur-xl transition-all",
              toast.variant === "success"
                ? "border-[#B6FF00]/40"
                : toast.variant === "error"
                  ? "border-red-500/40"
                  : "border-[#262626]"
            )}
          >
            <Icon
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                toast.variant === "success"
                  ? "text-[#B6FF00]"
                  : toast.variant === "error"
                    ? "text-red-400"
                    : "text-[#A1A1AA]"
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#A1A1AA]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

