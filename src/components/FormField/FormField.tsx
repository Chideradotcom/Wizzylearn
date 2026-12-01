import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  /** The input element. Style plain inputs with `fieldInputClass`. */
  children: ReactNode;
}

/** A label + input row (stacks vertically on small screens). */
export function FormField({ label, htmlFor, children }: FormFieldProps) {
  return (
    <div className="mb-2.5 flex justify-around max-md:mb-[18px] max-md:flex-col max-md:items-start">
      <label htmlFor={htmlFor} className="mr-2.5 max-md:mr-0 max-md:mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
