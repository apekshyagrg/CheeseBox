import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateRegister } from "../utils/validators";
import { authApi } from "../api/client";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [avatar, setAvatar] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    if (!form.acceptTerms) {
      nextErrors.acceptTerms = "You must accept the Terms and Conditions to continue.";
    }
    if (!avatar) nextErrors.avatar = "Profile picture is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("username", form.username.trim());
      data.append("email", form.email.trim());
      data.append("password", form.password);
      data.append("confirm_password", form.confirmPassword);
      data.append("avatar", avatar);
      await authApi.register(data);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join to save strips, share and host event booths."
      tagline="Real moments, framed."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input
          id="avatar"
          type="file"
          label="Profile picture"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setAvatar(e.target.files[0] ?? null)}
          error={errors.avatar}
        />
        <Input
          id="username"
          name="username"
          label="Username"
          placeholder="yourname"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
        />
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <div>
          <div className="flex items-center gap-2">
            <input
              id="acceptTerms"
              name="acceptTerms"
              type="checkbox"
              checked={form.acceptTerms}
              onChange={handleChange}
              aria-invalid={errors.acceptTerms ? "true" : "false"}
              className="h-5 w-5 rounded border-slate-400 accent-brand-600"
            />
            <label htmlFor="acceptTerms" className="text-sm text-slate-600">
              I agree to the{" "}
              <Link
                to="/terms"
                target="_blank"
                rel="noreferrer"
                className="text-brand-700 underline"
              >
                Terms and Conditions
              </Link>{" "}
             
            </label>
          </div>
          {errors.acceptTerms && (
            <p className="mt-1 text-sm text-red-600">{errors.acceptTerms}</p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Signing up..." : "Sign up"}
        </Button>
      </form>
    </AuthCard>
  );
}
