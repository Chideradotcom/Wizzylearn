import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";

interface NavMenuProps {
  /** `<li>` items for the menu. */
  children: ReactNode;
  className?: string;
  /**
   * Classes for the `<ul>`. It has `data-open` while the mobile menu is open,
   * so style the open state with `data-open:` utilities.
   */
  listClassName?: string;
}

/**
 * A nav list that collapses behind a hamburger button below the md breakpoint.
 * Closes when a link is clicked, on Escape, or on a click outside it.
 */
export function NavMenu({ children, className, listClassName }: NavMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={className} ref={rootRef}>
      <button
        type="button"
        className="hidden px-2 py-1 text-xl max-md:block"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <i className="fa-solid fa-bars" />
      </button>
      <nav>
        <ul
          data-open={open || undefined}
          className={cn("flex", listClassName)}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          {children}
        </ul>
      </nav>
    </div>
  );
}
