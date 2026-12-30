import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useNavigate } from "react-router";
import AuthLayout from "../components/Auth/AuthLayout.jsx";
import LoginForm from "../components/Auth/LoginForm.jsx";
import { useAuth } from "../context/authContext.js";

// The same rules as the backend's loginSchema
const schema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema) });

  const onLogin = async ({ email, password }) => {
    setServerError("");
    try {
      await login(email, password);
      // Back to where the user came from (set in Phase 5), or Home
      navigate(location.state?.from ?? "/", { replace: true });
    } catch (err) {
      setServerError(err.message);   // e.g. "Invalid email or password"
    }
  };

  return (
    <AuthLayout mode="login">
      <LoginForm
        onSubmit={handleSubmit(onLogin)}
        getFieldProps={register}
        errors={errors}
        formError={serverError}
        isSubmitting={isSubmitting}
      />
    </AuthLayout>
  );
}

export default LoginPage;