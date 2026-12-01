import { Link } from "react-router";
import { NavMenu } from "../NavMenu/NavMenu";
import { cn } from "../../lib/cn";
import styles from "./SiteHeader.module.css";

const LINKS = [
  { label: "Join Now", to: "/signup" },
  { label: "About", href: "#" },
  { label: "FAQs", href: "#" },
];

/** Header used on the public pages (landing, login, signup). */
export function SiteHeader() {
  return (
    <header className="bg-navy font-roboto text-off-white fixed inset-x-0 top-0 z-100 flex h-[75px] items-center justify-between p-2.5 max-md:h-auto max-md:px-[4vw]">
      <h1 className="text-[2em] font-bold max-md:text-[1.6rem] max-md:leading-tight">
        <Link to="/">WizzyLearn</Link>
      </h1>
      <NavMenu listClassName="max-md:pointer-events-none max-md:absolute max-md:top-full max-md:left-0 max-md:z-1000 max-md:w-full max-md:flex-col max-md:gap-2.5 max-md:bg-navy max-md:py-5 max-md:opacity-0 max-md:transition-opacity max-md:data-open:pointer-events-auto max-md:data-open:opacity-100">
        {LINKS.map(({ label, to, href }) => (
          <li
            key={label}
            className={cn(
              styles.navItem,
              "relative ml-2.5 max-md:mx-auto max-md:my-2.5 max-md:text-lg",
            )}
          >
            {to ? <Link to={to}>{label}</Link> : <a href={href}>{label}</a>}
          </li>
        ))}
      </NavMenu>
    </header>
  );
}
