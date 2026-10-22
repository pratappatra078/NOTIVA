import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useToast } from "../hooks/useToast";
import { registerUser } from "../services/auth.api";

export default function RegisterPage() {
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
        setFormError("");
    };

    const validate = () => {
        const nextErrors = {};

        if (!form.name.trim()) {
            nextErrors.name = "Name is required.";
        } else if (form.name.trim().length < 2) {
            nextErrors.name = "Name must be at least 2 characters.";
        }

        if (!form.username.trim()) {
            nextErrors.username = "Username is required.";
        } else if (!/^[a-zA-Z0-9._-]{3,30}$/.test(form.username.trim())) {
            nextErrors.username =
                "Use 3-30 letters, numbers, dots, dashes or underscores.";
        }

        if (!form.email.trim()) {
            nextErrors.email = "Email is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
            nextErrors.email = "Enter a valid email address.";
        }

        if (!form.password) {
            nextErrors.password = "Password is required.";
        } else if (form.password.length < 8) {
            nextErrors.password = "Password must be at least 8 characters.";
        }

        if (form.confirmPassword !== form.password) {
            nextErrors.confirmPassword = "Passwords do not match.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validate()) return;

        setLoading(true);
        setFormError("");

        try {
            await registerUser({
                name: form.name.trim(),
                username: form.username.trim().toLowerCase(),
                email: form.email.trim().toLowerCase(),
                password: form.password,
            });

            showToast("Account created. Please sign in.");
            navigate("/login", { replace: true });
        } catch (err) {
            setFormError(err.response?.data?.message || "Registration failed. Please try again.");

            if (err.response?.data?.errors) {
                setErrors(err.response.data.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Start organising your thoughts in seconds."
            footer={
                <>
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                        Sign in
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {formError && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
                    >
                        {formError}
                    </div>
                )}

                <Input
                    label="Full name"
                    name="name"
                    value={form.name}
                    onChange={handleChange("name")}
                    error={errors.name}
                    placeholder="Ada Lovelace"
                    autoComplete="name"
                    maxLength={80}
                    required
                />

                <Input
                    label="Username"
                    name="username"
                    value={form.username}
                    onChange={handleChange("username")}
                    error={errors.username}
                    placeholder="ada"
                    hint="Letters, numbers, dots, dashes or underscores."
                    autoComplete="username"
                    maxLength={30}
                    required
                />

                <Input
                    label="Email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange("email")}
                    error={errors.email}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange("password")}
                    error={errors.password}
                    placeholder="At least 8 characters"
                    hint="Use at least 8 characters."
                    autoComplete="new-password"
                    minLength={8}
                    required
                />

                <Input
                    label="Confirm password"
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange("confirmPassword")}
                    error={errors.confirmPassword}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    required
                />

                <Button type="submit" loading={loading} className="w-full" size="lg">
                    {loading ? "Creating account…" : "Create account"}
                </Button>

                <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                    <Link to="/" className="hover:text-slate-800 dark:hover:text-slate-200">
                        ← Back to home
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
