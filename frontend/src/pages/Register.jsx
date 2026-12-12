import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialRole =
    searchParams.get("role") === "owner" ? "owner" : "renter";

  const [roleState, setRoleState] = useState({
    param: initialRole,
    value: initialRole,
  });
  const selectedRole =
    roleState.param === initialRole ? roleState.value : initialRole;

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    if (e.target.name === "role") {
      setRoleState({ param: initialRole, value: e.target.value });
      return;
    }
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister({ ...form, role: selectedRole });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        role: selectedRole,
        password: form.password,
      });
      navigate("/login", {
        state: { registered: true, from: location.state?.from },
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Kathmandu Room Finder as a renter or a listing owner."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="text-[#2997FF] hover:text-[#0066CC] hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>

        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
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

        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-[14px] font-semibold text-[#1D1D1F]">
            Account type
          </legend>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {[
              { value: "renter", label: "Looking for a room" },
              { value: "owner", label: "Listing rooms" },
            ].map((option) => {
              const selected = selectedRole === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-[8px] border px-3 text-center text-[14px] font-semibold ${
                    selected
                      ? "border-[#0071E3] bg-[#0071E3] text-[#FFFFFF]"
                      : "border-[#D2D2D7] bg-[#FFFFFF] text-[#1D1D1F]"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={selected}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
          {errors.role && (
            <p className="text-[12px] font-semibold text-[#B64400]">
              {errors.role}
            </p>
          )}
        </fieldset>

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

        <Button type="submit" className="mt-2 w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
