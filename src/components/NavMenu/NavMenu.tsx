import { useEffect, useRef, useState, type ReactNode } from "react";
import "./NavMenu.css";

interface NavMenuProps {
  /** `<li>` items for the menu. */
  children: ReactNode;
}

/**
 * A nav list that collapses behind a hamburger button on small screens.
 * Closes when a link is clicked or when the user clicks anywhere outside it.
 * Each page styles the open state via `.nav-menu-list.open`.
 */
export function NavMenu({ children }: NavMenuProps) {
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
    <div className="nav-menu" ref={rootRef}>
      <button
        type="button"
        className="hamburger"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <i className="fa-solid fa-bars" />
      </button>
      <nav>
        <ul
          className={open ? "nav-menu-list open" : "nav-menu-list"}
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
