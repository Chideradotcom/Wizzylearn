import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

/** The purple rounded card the dashboard features sit in. Set max-w-* via className. */
export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto my-8 w-full rounded-xl bg-violet p-8 text-off-white shadow-[0_4px_24px_rgba(0,0,0,0.2)] max-md:my-0 max-md:w-[95vw] max-md:p-4",
        className,
      )}
    >
      {children}
    </div>
  );
}
