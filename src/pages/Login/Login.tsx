import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { AuthLayout } from "../../components/AuthLayout/AuthLayout";
import { authSubmitClass } from "../../components/AuthLayout/authStyles";
import { FormError } from "../../components/FormError/FormError";
import { FormField } from "../../components/FormField/FormField";
import { fieldInputClass } from "../../components/FormField/fieldStyles";
import { PasswordInput } from "../../components/PasswordInput/PasswordInput";
import { SocialAuthButtons } from "../../components/SocialAuthButtons/SocialAuthButtons";
import { AuthError, useAuth } from "../../features/auth";
import { formField } from "../../lib/formField";

export default function Login() {
  const { user, logIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");

  // Send the user back to the dashboard page they were trying to open, if any.
  const from = (location.state as { from?: { pathname: string } } | null)?.from
    ?.pathname;

  // Already signed in (or just signed in): go on to the app.
  if (user) return <Navigate to={from ?? "/dashboard"} replace />;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      logIn(formField(data, "email"), formField(data, "password"));
      void navigate(from ?? "/dashboard", { replace: true });
    } catch (err) {
      if (!(err instanceof AuthError)) throw err;
      setError(err.message);
    }
  }

  return (
    <AuthLayout title="Welcome back!">
      <form onSubmit={handleSubmit}>
        <FormField label="Email" htmlFor="email">
          <input
            type="email"
            placeholder="example@gmail.com"
            name="email"
            id="email"
            autoComplete="email"
            className={fieldInputClass}
            required
          />
        </FormField>
        <FormField label="Password" htmlFor="password">
          <PasswordInput
            placeholder="*********"
            name="password"
            id="password"
            autoComplete="current-password"
            required
          />
        </FormField>

        <FormError className="mt-1 mb-3">{error}</FormError>

        <div className="mt-2.5 grid justify-center max-md:justify-stretch">
          <button className={authSubmitClass} type="submit">
            Login
          </button>
        </div>
      </form>

      <SocialAuthButtons redirectTo={from} />

      <p className="my-4">
        Don't have an account? <Link to="/signup">Signup</Link>
      </p>
    </AuthLayout>
  );
}
