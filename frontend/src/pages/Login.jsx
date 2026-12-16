import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateLogin } from "../utils/validators";
import { useAuth } from "../hooks/useAuth";

// One login for everyone. After a successful login, GuestRoute sends the person
// to their own dashboard based on the role stored in the database.
export default function Login() {
  const { login } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ identifier: form.identifier.trim(), password: form.password });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
    // On success this page is replaced by the dashboard, so nothing else to do
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to keep your strips, albums and events."
      tagline="Snap it. Strip it. Share it."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {location.state?.registered && (
          <Alert type="success">Account created. You can sign in now.</Alert>
        )}
        <Alert>{serverError}</Alert>
        <Input
          id="identifier"
          name="identifier"
          label="Email or username"
          placeholder="you@example.com"
          autoComplete="username"
          value={form.identifier}
          onChange={handleChange}
          error={errors.identifier}
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
        <Button as={Link} to="/" variant="secondary" className="w-full">
          Continue as guest
        </Button>
      </form>
    </AuthCard>
  );
}
