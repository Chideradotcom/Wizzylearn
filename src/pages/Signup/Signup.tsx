import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AuthLayout } from "../../components/AuthLayout/AuthLayout";
import { PasswordInput } from "../../components/PasswordInput/PasswordInput";
import { SocialAuthButtons } from "../../components/SocialAuthButtons/SocialAuthButtons";
import { AuthError, useAuth } from "../../features/auth";
import { formField } from "../../lib/formField";
import "./Signup.css";

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      signUp({
        name: formField(data, "name"),
        email: formField(data, "email"),
        password: formField(data, "password"),
      });
      void navigate("/login");
    } catch (err) {
      if (!(err instanceof AuthError)) throw err;
      setError(err.message);
    }
  }

  return (
    <AuthLayout title="Join the fun now!!!">
      <form onSubmit={handleSubmit} className="signup-form">
        <div className="form-control">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            placeholder="John Doe"
            name="name"
            id="name"
            autoComplete="name"
            required
          />
        </div>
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
            autoComplete="new-password"
            required
          />
        </div>

        <p className="tandc">
          By clicking the button below, you agree to the{" "}
          <a href="#">terms and conditions</a>
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <div className="terms">
          <label>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            I agree
          </label>
          {/* Hidden (not removed) until the terms are accepted, as on the original page. */}
          <button
            className="auth-submit"
            type="submit"
            disabled={!agreed}
            hidden={!agreed}
          >
            Sign Up
          </button>
        </div>
      </form>

      <SocialAuthButtons />

      <p>
        <Link to="/login">Login</Link> if you already have an account
      </p>
    </AuthLayout>
  );
}
