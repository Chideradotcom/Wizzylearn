import { useState, type InputHTMLAttributes } from "react";
import { fieldInputClass } from "../FormField/fieldStyles";
import { cn } from "../../lib/cn";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

/** Password field with a show/hide eye toggle. */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative w-full">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(fieldInputClass, "pr-9", className)}
      />
      <button
        type="button"
        className="absolute top-1/2 right-2 -translate-y-1/2 text-[1.1em] text-[#888]"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((v) => !v)}
      >
        <i className={visible ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"} />
      </button>
    </div>
  );
}
