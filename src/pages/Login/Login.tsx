import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { AuthLayout } from "../../components/AuthLayout/AuthLayout";
import { PasswordInput } from "../../components/PasswordInput/PasswordInput";
import { SocialAuthButtons } from "../../components/SocialAuthButtons/SocialAuthButtons";
import { AuthError, useAuth } from "../../features/auth";
import { formField } from "../../lib/formField";
import "./Login.css";

export default function Login() {
  const { logIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");

  // Send the user back to the dashboard page they were trying to open, if any.
  const from = (location.state as { from?: { pathname: string } } | null)?.from
    ?.pathname;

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
      <form onSubmit={handleSubmit} className="login-form">
        <div className="form-control">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            placeholder="example@gmail.com"
            name="email"
            id="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="form-control">
          <label htmlFor="password">Password</label>
          <PasswordInput
            placeholder="*********"
            name="password"
            id="password"
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <div className="login-actions">
          <button className="auth-submit" type="submit">
            Login
          </button>
        </div>
      </form>

      <SocialAuthButtons redirectTo={from} />

      <p>
        Don't have an account? <Link to="/signup">Signup</Link>
      </p>
    </AuthLayout>
  );
}
