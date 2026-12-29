import { AlertCircle } from "lucide-react";
import AuthField from "./AuthField.jsx";
import styles from "./AuthForm.module.css";

function LoginForm({
  onSubmit,
  getFieldProps = () => ({}),
  errors = {},
  formError,
  isSubmitting = false,
  onForgotPassword,
}) {
  return (
    <form
      className={styles.form}
      onSubmit={onSubmit ?? ((e) => e.preventDefault())}
      noValidate
    >
      <AuthField
        id="login-email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        disabled={isSubmitting}
        error={errors.email}
        {...getFieldProps("email")}
      />

      <AuthField
        id="login-password"
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        disabled={isSubmitting}
        error={errors.password}
        labelAction={
          <button type="button" onClick={onForgotPassword} className={styles.textButton}>
            Forgot password?
          </button>
        }
        {...getFieldProps("password")}
      />

      {formError && (
        <p role="alert" className={styles.banner}>
          <AlertCircle className={styles.smallIcon} aria-hidden="true" />
          <span>{formError}</span>
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className={styles.submit}>
        {isSubmitting && <span className={styles.spinner} aria-hidden="true" />}
        {isSubmitting ? "Signing in…" : "Sign In"}
      </button>
    </form>
  );
}

export default LoginForm;
