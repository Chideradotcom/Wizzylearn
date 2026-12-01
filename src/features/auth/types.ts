export type SocialProvider = "google" | "github";

export interface User {
  name: string;
  email: string;
  photoURL?: string | null;
  provider: "password" | SocialProvider;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
}

export interface AuthContextValue {
  user: User | null;
  signUp: (input: SignUpInput) => void;
  logIn: (email: string, password: string) => void;
  /** Finish Google sign-in with the access token from useGoogleLogin. */
  googleSignIn: (accessToken: string) => Promise<void>;
  githubSignIn: () => Promise<void>;
  logOut: () => Promise<void>;
}
