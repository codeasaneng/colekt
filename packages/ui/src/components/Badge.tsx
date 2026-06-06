import * as React from "react";
import { cn } from "../utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "error";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const baseStyles = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background";
  
  const variants = {
    default: "bg-primary text-white",
    secondary: "bg-surfaceHover text-text-primary border border-border",
    outline: "text-text-primary border border-border",
    success: "bg-status-success/20 text-status-success border border-status-success/30",
    warning: "bg-status-warning/20 text-status-warning border border-status-warning/30",
    error: "bg-status-error/20 text-status-error border border-status-error/30",
  };

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props} />
  );
}

export { Badge };
