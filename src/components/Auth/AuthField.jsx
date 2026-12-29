import { useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import styles from "./AuthForm.module.css";

/**
 * One labelled input for the auth forms.
 *
 * Props:
 *  - id, label, type ("text" | "email" | "password" ...)
 *  - error:       string, or an object with .message (react-hook-form's errors.x works as-is)
 *  - hint:        helper text shown when there is no error
 *  - labelAction: element shown at the right of the label (e.g. "Forgot password?")
 *  - any other prop (name, value, onChange, onBlur, ref, placeholder,
 *    autoComplete, disabled ...) goes straight to the <input>,
 *    so {...register("email")} from react-hook-form can be spread on it.
 */
function AuthField({ id, label, type = "text", error, hint, labelAction, ...inputProps }) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const errorText = typeof error === "string" ? error : error?.message;
  const messageId = `${id}-message`;
  const hasMessage = Boolean(errorText || hint);

  return (
    <div>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {labelAction}
      </div>

      <div className={styles.inputWrap}>
        <input
          id={id}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={errorText ? true : undefined}
          aria-describedby={hasMessage ? messageId : undefined}
          className={`${styles.input} ${isPassword ? styles.inputPassword : ""}`}
          {...inputProps}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            className={styles.eyeButton}
          >
            {showPassword ? (
              <EyeOff className={styles.icon} aria-hidden="true" />
            ) : (
              <Eye className={styles.icon} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {errorText ? (
        <p id={messageId} className={styles.fieldError}>
          <AlertCircle className={styles.smallIcon} aria-hidden="true" />
          <span>{errorText}</span>
        </p>
      ) : hint ? (
        <p id={messageId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export default AuthField;
