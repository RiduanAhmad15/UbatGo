import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-14 w-full rounded-xl border border-slate-200 bg-white px-5 text-lg text-ink placeholder:text-slate-400 transition focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
