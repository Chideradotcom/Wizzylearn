import type { ReactNode } from "react";
import { SiteHeader } from "../SiteHeader/SiteHeader";
import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

/** Page frame shared by the login and signup pages. */
export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <div className="font-roboto min-h-screen px-2 pt-[calc(5rem+8px)] pb-10">
      <SiteHeader />
      <section
        className={`${styles.card} bg-navy text-off-white mx-auto grid w-[580px] max-w-full content-center justify-center rounded-[10px] p-10 max-md:w-[98vw] max-md:rounded-none max-md:px-[4vw] max-md:py-[18px]`}
      >
        <div className="grid justify-center">
          <h3 className="bg-coral -mt-2.5 mb-[29px] w-full max-w-[200px] rounded-[10px] p-2.5 text-center text-[1.17em] font-bold max-md:max-w-full max-md:p-2 max-md:text-lg">
            {title}
          </h3>
        </div>
        {children}
      </section>
    </div>
  );
}
