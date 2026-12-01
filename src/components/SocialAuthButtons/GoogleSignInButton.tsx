import { useGoogleLogin, useGoogleOAuth } from "@react-oauth/google";
import { GOOGLE_NOT_CONFIGURED, googleClientId } from "../../features/auth";
import { SocialButton } from "./SocialButton";

interface GoogleSignInButtonProps {
  pending: boolean;
  disabled: boolean;
  /** Called with the OAuth access token once the user approves. */
  onToken: (accessToken: string) => void;
  onStart: () => void;
  onError: (message: string) => void;
}

const look = {
  label: "Sign in with Google",
  icon: "fa-brands fa-google text-[#4285f4]",
  className: "border-[#dadce0] bg-white text-[#3c4043]",
};

/** "Sign in with Google" via @react-oauth/google (Google Identity Services). */
export function GoogleSignInButton(props: GoogleSignInButtonProps) {
  // useGoogleLogin needs <GoogleOAuthProvider>, which AuthProvider only
  // renders when a client ID is configured.
  if (!googleClientId()) {
    return (
      <SocialButton
        {...look}
        pending={false}
        disabled={props.disabled}
        onClick={() => props.onError(GOOGLE_NOT_CONFIGURED)}
      />
    );
  }
  return <ConfiguredGoogleButton {...props} />;
}

function ConfiguredGoogleButton({
  pending,
  disabled,
  onToken,
  onStart,
  onError,
}: GoogleSignInButtonProps) {
  const { scriptLoadedSuccessfully } = useGoogleOAuth();
  const login = useGoogleLogin({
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
      disabled={disabled || !scriptLoadedSuccessfully}
      onClick={() => {
        onStart();
        login();
      }}
    />
  );
}
