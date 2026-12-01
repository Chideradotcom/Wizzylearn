import { cn } from "../../lib/cn";

interface SocialButtonProps {
  label: string;
  icon: string;
  className: string;
  pending: boolean;
  disabled: boolean;
  onClick: () => void;
}

/** One branded "Sign in with …" button. */
export function SocialButton({
  label,
  icon,
  className,
  pending,
  disabled,
  onClick,
}: SocialButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center justify-center gap-2.5 rounded-[5px] border px-3.5 py-2.5 font-medium transition hover:enabled:-translate-y-px hover:enabled:brightness-110 disabled:cursor-progress disabled:opacity-70",
        className,
      )}
      disabled={disabled}
      onClick={onClick}
    >
      <i className={`${icon} w-[1.2em] text-[1.1em]`} aria-hidden="true" />
      <span>{pending ? "Connecting…" : label}</span>
    </button>
  );
}
