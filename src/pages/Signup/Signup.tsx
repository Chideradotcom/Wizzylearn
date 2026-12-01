import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { AuthLayout } from "../../components/AuthLayout/AuthLayout";
import { authSubmitClass } from "../../components/AuthLayout/authStyles";
import { FormError } from "../../components/FormError/FormError";
import { FormField } from "../../components/FormField/FormField";
import { fieldInputClass } from "../../components/FormField/fieldStyles";
import { cn } from "../../lib/cn";
import { PasswordInput } from "../../components/PasswordInput/PasswordInput";
import { SocialAuthButtons } from "../../components/SocialAuthButtons/SocialAuthButtons";
import { AuthError, useAuth } from "../../features/auth";
import { formField } from "../../lib/formField";

export default function Signup() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/dashboard" replace />;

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
      <form onSubmit={handleSubmit}>
        <FormField label="Name" htmlFor="name">
          <input
            type="text"
            placeholder="John Doe"
            name="name"
            id="name"
            autoComplete="name"
            className={fieldInputClass}
            required
          />
        </FormField>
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
            autoComplete="new-password"
            required
          />
        </FormField>

        <p className="my-4 max-md:px-0.5 max-md:text-left max-md:text-[0.95rem]">
          By clicking the button below, you agree to the{" "}
          <a href="#" className="text-off-white">
            terms and conditions
          </a>
        </p>

        <FormError className="mt-1 mb-3">{error}</FormError>

        <div className="mb-2.5 flex min-h-9 items-center justify-center gap-2.5 max-md:flex-col max-md:items-stretch max-md:gap-2">
          <label className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            I agree
          </label>
          {/* Invisible (still taking space) until the terms are accepted, as on the original page. */}
          <button
            className={cn(authSubmitClass, !agreed && "invisible")}
            type="submit"
            disabled={!agreed}
          >
            Sign Up
          </button>
        </div>
      </form>

      <SocialAuthButtons />

      <p className="my-4">
        <Link to="/login">Login</Link> if you already have an account
      </p>
    </AuthLayout>
  );
}
