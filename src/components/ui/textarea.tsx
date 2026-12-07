import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[96px] w-full rounded-lg border border-[#262626] bg-[#101010] px-3 py-2 text-sm text-white placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:border-[#B6FF00]/60 focus-visible:ring-2 focus-visible:ring-[#B6FF00]/20 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };

