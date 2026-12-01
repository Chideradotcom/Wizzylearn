import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  AuthError,
  preloadGithubSignIn,
  useAuth,
  type SocialProvider,
} from "../../features/auth";
import { FormError } from "../FormError/FormError";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { SocialButton } from "./SocialButton";
import styles from "./SocialAuthButtons.module.css";

interface SocialAuthButtonsProps {
  /** Where to go after signing in. */
  redirectTo?: string;
}

/** "Sign in with Google" (@react-oauth/google) and "Sign in with GitHub" (Firebase). */
export function SocialAuthButtons({
  redirectTo = "/dashboard",
}: SocialAuthButtonsProps) {
  const { googleSignIn, githubSignIn } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState<SocialProvider | null>(null);
  const [error, setError] = useState("");

  useEffect(preloadGithubSignIn, []);

  // "Connecting…" starts once a popup has returned (or, for GitHub, when the
  // Firebase popup opens). A popup that never calls back can't leave the
  // buttons stuck disabled.
  async function run(provider: SocialProvider, signIn: () => Promise<void>) {
    setError("");
    setPending(provider);
    try {
      await signIn();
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
      <GoogleSignInButton
        pending={pending === "google"}
        disabled={pending !== null}
        onToken={(token) => void run("google", () => googleSignIn(token))}
        onError={setError}
      />
      <SocialButton
        label="Sign in with GitHub"
        icon="fa-brands fa-github"
        className="border-transparent bg-[#24292f] text-white"
        pending={pending === "github"}
        disabled={pending !== null}
        onClick={() => void run("github", githubSignIn)}
      />
      <FormError className="text-sm">{error}</FormError>
    </div>
  );
}
