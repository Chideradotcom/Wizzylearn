import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  AuthError,
  preloadSocialSignIn,
  useAuth,
  type SocialProvider,
} from "../../features/auth";
import "./SocialAuthButtons.css";

const PROVIDERS: { id: SocialProvider; label: string; icon: string }[] = [
  { id: "google", label: "Sign in with Google", icon: "fa-brands fa-google" },
  {
    id: "facebook",
    label: "Sign in with Facebook",
    icon: "fa-brands fa-facebook-f",
  },
  { id: "github", label: "Sign in with GitHub", icon: "fa-brands fa-github" },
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
    <div className="social-auth">
      <div className="social-auth-divider">
        <span>or</span>
      </div>
      {PROVIDERS.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={`social-auth-button social-auth-${id}`}
          disabled={pending !== null}
          onClick={() => handleClick(id)}
        >
          <i className={icon} aria-hidden="true" />
          <span>{pending === id ? "Connecting…" : label}</span>
        </button>
      ))}
      {error && (
        <p className="social-auth-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
