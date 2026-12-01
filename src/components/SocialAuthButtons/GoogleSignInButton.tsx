import {
  GoogleOAuthProvider,
  useGoogleLogin,
  useGoogleOAuth,
} from "@react-oauth/google";
import { useState } from "react";
import { GOOGLE_NOT_CONFIGURED, googleClientId } from "../../features/auth";
import { SocialButton } from "./SocialButton";

interface GoogleSignInButtonProps {
  pending: boolean;
  disabled: boolean;
  /** Called with the OAuth access token once the user approves. */
  onToken: (accessToken: string) => void;
  onError: (message: string) => void;
}

const look = {
  label: "Sign in with Google",
  icon: "fa-brands fa-google text-[#4285f4]",
  className: "border-[#dadce0] bg-white text-[#3c4043]",
};

export const GOOGLE_SCRIPT_FAILED =
  "Couldn't load Google sign-in. Check your connection, or allow accounts.google.com if a blocker is on.";

/**
 * "Sign in with Google" via @react-oauth/google (Google Identity Services).
 * The provider lives here, not at the app root, so Google's script is only
 * downloaded on pages that show this button.
 */
export function GoogleSignInButton(props: GoogleSignInButtonProps) {
  const [scriptFailed, setScriptFailed] = useState(false);
  const clientId = googleClientId();

  if (!clientId) {
    return (
      <SocialButton
        {...look}
        pending={false}
        disabled={props.disabled}
        onClick={() => props.onError(GOOGLE_NOT_CONFIGURED)}
      />
    );
  }
  return (
    <GoogleOAuthProvider
      clientId={clientId}
      onScriptLoadError={() => setScriptFailed(true)}
    >
      <ConfiguredGoogleButton {...props} scriptFailed={scriptFailed} />
    </GoogleOAuthProvider>
  );
}

function ConfiguredGoogleButton({
  pending,
  disabled,
  onToken,
  onError,
  scriptFailed,
}: GoogleSignInButtonProps & { scriptFailed: boolean }) {
  const { scriptLoadedSuccessfully } = useGoogleOAuth();
  const login = useGoogleLogin({
    // Always show the account chooser: googleLogout() can't sign the user
    // out of Google, so without this a shared computer would silently sign
    // the previous account back in.
    prompt: "select_account",
    onSuccess: (res) => onToken(res.access_token),
    onError: (err) =>
      onError(
        err.error === "access_denied"
          ? "Google sign-in was cancelled."
          : "Couldn't sign in with Google. Please try again.",
      ),
    onNonOAuthError: (err) =>
      onError(
        err.type === "popup_failed_to_open"
          ? "Your browser blocked the sign-in popup. Allow popups and try again."
          : "Google sign-in was cancelled.",
      ),
  });

  return (
    <SocialButton
      {...look}
      pending={pending}
      // Only wait while the script is still loading; if it failed, stay
      // clickable so the user gets an explanation instead of a dead button.
      disabled={disabled || (!scriptLoadedSuccessfully && !scriptFailed)}
      onClick={() => (scriptFailed ? onError(GOOGLE_SCRIPT_FAILED) : login())}
    />
  );
}
