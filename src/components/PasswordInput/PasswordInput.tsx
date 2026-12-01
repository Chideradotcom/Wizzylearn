import { useState, type InputHTMLAttributes } from "react";
import "./PasswordInput.css";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

/** Password field with a show/hide eye toggle. */
export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-wrapper">
      <input {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="toggle-password"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((v) => !v)}
      >
        <i className={visible ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"} />
      </button>
    </div>
  );
}
