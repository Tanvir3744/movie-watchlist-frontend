import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router";
import AuthLayout from "../components/Auth/AuthLayout.jsx";
import RegisterForm from "../components/Auth/RegisterForm.jsx";
import { useAuth } from "../context/authContext.js";


const schema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .pipe(z.email("Invalid email address")),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be at most 128 characters")
      .regex(/[a-z]/, "Password must contain a lowercase letter")
      .regex(/[A-Z]/, "Password must contain an uppercase letter")
      .regex(/[0-9]/, "Password must contain a number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.literal(true, { message: "Please accept the terms to continue" }),
  })
  // Runs after the fields above: compares the two passwords
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"], // show the error under "Confirm password"
    message: "Passwords don't match",
  });

function RegisterPage() {
  
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onRegister = async ({ username, email, password }) => {
    setServerError("");
    try {
      await registerUser(username, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      const fieldErrors = Object.entries(err.fieldErrors ?? {});
      
      fieldErrors.forEach(([field, message]) => setError(field, { message }));
      if (fieldErrors.length === 0) setServerError(err.message);
    }
  };

  return (
    <AuthLayout mode="register">
      <RegisterForm
        onSubmit={handleSubmit(onRegister)}
        getFieldProps={register}
        errors={errors}
        formError={serverError}
        isSubmitting={isSubmitting}
      />
    </AuthLayout>
  );
}

export default RegisterPage;
