import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  AuthError,
  preloadSocialSignIn,
  useAuth,
  type SocialProvider,
} from "../../features/auth";
import { FormError } from "../FormError/FormError";
import styles from "./SocialAuthButtons.module.css";

const PROVIDERS: {
  id: SocialProvider;
  label: string;
  icon: string;
  className: string;
}[] = [
  {
    id: "google",
    label: "Sign in with Google",
    icon: "fa-brands fa-google text-[#4285f4]",
    className: "border-[#dadce0] bg-white text-[#3c4043]",
  },
  {
    id: "facebook",
    label: "Sign in with Facebook",
    icon: "fa-brands fa-facebook-f",
    className: "border-transparent bg-[#1877f2] text-white",
  },
  {
    id: "github",
    label: "Sign in with GitHub",
    icon: "fa-brands fa-github",
    className: "border-transparent bg-[#24292f] text-white",
  },
];

interface SocialAuthButtonsProps {
  /** Where to go after signing in. */
  redirectTo?: string;
}

/** "Sign in with Google / Facebook / GitHub" buttons (Firebase Auth popups). */
export function SocialAuthButtons({
  redirectTo = "/dashboard",
}: SocialAuthButtonsProps) {
  const { socialSignIn } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState<SocialProvider | null>(null);
  const [error, setError] = useState("");

  useEffect(preloadSocialSignIn, []);

  async function handleClick(provider: SocialProvider) {
    setError("");
    setPending(provider);
    try {
      await socialSignIn(provider);
      void navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof AuthError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="mt-4 grid gap-2.5">
      <div
        className={`${styles.divider} flex items-center gap-2.5 text-sm opacity-80`}
      >
        <span>or</span>
      </div>
      {PROVIDERS.map(({ id, label, icon, className }) => (
        <button
          key={id}
          type="button"
          className={`flex w-full items-center justify-center gap-2.5 rounded-[5px] border px-3.5 py-2.5 font-medium transition hover:enabled:-translate-y-px hover:enabled:brightness-110 disabled:cursor-progress disabled:opacity-70 ${className}`}
          disabled={pending !== null}
          onClick={() => handleClick(id)}
        >
          <i className={`${icon} w-[1.2em] text-[1.1em]`} aria-hidden="true" />
          <span>{pending === id ? "Connecting…" : label}</span>
        </button>
      ))}
      <FormError className="text-sm">{error}</FormError>
    </div>
  );
}
