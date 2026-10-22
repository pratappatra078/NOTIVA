import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function LoginPage() {
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [loading, setLoading] = useState(false);

    const redirectTo = location.state?.from || "/dashboard";

    const handleChange = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
        setFormError("");
    };

    const validate = () => {
        const nextErrors = {};

        if (!form.email.trim()) {
            nextErrors.email = "Email is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
            nextErrors.email = "Enter a valid email address.";
        }

        if (!form.password) {
            nextErrors.password = "Password is required.";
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
            await login(form.email.trim().toLowerCase(), form.password);
            showToast("Signed in successfully.");
            navigate(redirectTo, { replace: true });
        } catch (err) {
            const message =
                err.response?.data?.message || "Unable to sign in. Please try again.";

            setFormError(message);

            if (err.response?.data?.errors) {
                setErrors(err.response.data.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to reach your notes."
            footer={
                <>
                    Don&apos;t have an account?{" "}
                    <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                        Create one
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
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                />

                <Button type="submit" loading={loading} className="w-full" size="lg">
                    {loading ? "Signing in…" : "Sign in"}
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
