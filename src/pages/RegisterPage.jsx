import AuthLayout from "../components/Auth/AuthLayout.jsx";
import RegisterForm from "../components/Auth/RegisterForm.jsx";

function RegisterPage() {
  return (
    <AuthLayout mode="register">
      <RegisterForm />
    </AuthLayout>
  );
}

export default RegisterPage;
