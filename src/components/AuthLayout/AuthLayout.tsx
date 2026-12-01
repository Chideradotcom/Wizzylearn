import type { ReactNode } from "react";
import { SiteHeader } from "../SiteHeader/SiteHeader";
import "./AuthLayout.css";

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

/** Page frame shared by the login and signup pages. */
export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <SiteHeader />
      <section className="auth-card">
        <div className="topic">
          <h3>{title}</h3>
        </div>
        {children}
      </section>
    </div>
  );
}
