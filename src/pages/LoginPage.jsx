import AuthLayout from "../components/Auth/AuthLayout.jsx";
import LoginForm from "../components/Auth/LoginForm.jsx";

function LoginPage() {
  return (
    <AuthLayout mode="login">
      <LoginForm />
    </AuthLayout>
  );
}

export default LoginPage;
