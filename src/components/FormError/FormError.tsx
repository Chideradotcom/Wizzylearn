import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

/** Inline error message (replaces the original site's alert() popups). */
export function FormError({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className={cn(
        "rounded-[5px] border border-[#ffab91] bg-coral/15 px-2.5 py-2 text-center",
        className,
      )}
    >
      {children}
    </p>
  );
}
