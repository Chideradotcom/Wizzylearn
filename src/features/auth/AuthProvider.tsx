import { useMemo, useState, type ReactNode } from "react";
import { AuthContext } from "./authContext";
import * as authService from "./authService";
import type { AuthContextValue, User } from "./types";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(authService.loadSession);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      signUp: authService.signUp,
      logIn: (email, password) => setUser(authService.logIn(email, password)),
      googleSignIn: async (accessToken) =>
        setUser(await authService.completeGoogleSignIn(accessToken)),
      githubSignIn: async () => setUser(await authService.githubSignIn()),
      logOut: async () => {
        setUser(null);
        await authService.logOut(user);
      },
    }),
    [user],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
