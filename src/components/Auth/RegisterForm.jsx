import { AlertCircle } from "lucide-react";
import AuthField from "./AuthField.jsx";
import styles from "./AuthForm.module.css";

/**
 * Register form (design only, no logic).
 *
 * Field names match the backend's POST /api/auth/register body
 * (username, email, password). confirmPassword and terms are front-end only.
 *
 * Props, for wiring it up:
 *  - onSubmit:      form submit handler (e.g. handleSubmit(onRegister) from react-hook-form)
 *  - getFieldProps: (name) => props for that input, e.g. `register` from react-hook-form
 *  - errors:        { username, email, password, confirmPassword, terms } — strings or { message }
 *  - formError:     server error shown in a banner (e.g. "user with this email already exists")
 *  - isSubmitting:  disables the form and shows a spinner on the button
 */
function RegisterForm({
  onSubmit,
  getFieldProps = () => ({}),
  errors = {},
  formError,
  isSubmitting = false,
}) {
  const termsError =
    typeof errors.terms === "string" ? errors.terms : errors.terms?.message;

  return (
    <form
      className={styles.form}
      onSubmit={onSubmit ?? ((e) => e.preventDefault())}
      noValidate
    >
      <AuthField
        id="register-username"
        label="Username"
        autoComplete="username"
        placeholder="e.g. filmfan42"
        disabled={isSubmitting}
        error={errors.username}
        hint="3–30 characters."
        {...getFieldProps("username")}
      />

      <AuthField
        id="register-email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        disabled={isSubmitting}
        error={errors.email}
        {...getFieldProps("email")}
      />

      <AuthField
        id="register-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="Create a password"
        disabled={isSubmitting}
        error={errors.password}
        hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
        {...getFieldProps("password")}
      />

      <AuthField
        id="register-confirm-password"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        disabled={isSubmitting}
        error={errors.confirmPassword}
        {...getFieldProps("confirmPassword")}
      />

      <div>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            className={styles.checkbox}
            disabled={isSubmitting}
            aria-invalid={termsError ? true : undefined}
            aria-describedby={termsError ? "register-terms-message" : undefined}
            {...getFieldProps("terms")}
          />
          <span>
            I agree to the <a href="#" className={styles.inlineLink}>Terms of Service</a> and{" "}
            <a href="#" className={styles.inlineLink}>Privacy Policy</a>
          </span>
        </label>
        {termsError && (
          <p id="register-terms-message" className={styles.fieldError}>
            <AlertCircle className={styles.smallIcon} aria-hidden="true" />
            <span>{termsError}</span>
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className={styles.banner}>
          <AlertCircle className={styles.smallIcon} aria-hidden="true" />
          <span>{formError}</span>
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className={styles.submit}>
        {isSubmitting && <span className={styles.spinner} aria-hidden="true" />}
        {isSubmitting ? "Creating account…" : "Create Account"}
      </button>
    </form>
  );
}

export default RegisterForm;
