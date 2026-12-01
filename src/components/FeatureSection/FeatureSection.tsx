import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

interface FeatureSectionProps {
  children: ReactNode;
  /** Skip the default side padding (the feature handles its own). */
  flush?: boolean;
  className?: string;
}

/** Outer frame for a dashboard feature view; centres it vertically on mobile. */
export function FeatureSection({
  children,
  flush,
  className,
}: FeatureSectionProps) {
  return (
    <section
      className={cn(
        "max-md:flex max-md:min-h-[70vh] max-md:flex-col max-md:justify-center",
        !flush && "px-2.5 max-md:px-0 max-md:py-2.5",
        className,
      )}
    >
      {children}
    </section>
  );
}
