export type SocialProvider = "google" | "facebook" | "github";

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
  socialSignIn: (provider: SocialProvider) => Promise<void>;
  logOut: () => Promise<void>;
}
