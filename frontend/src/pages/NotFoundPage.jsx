import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import Button from "../components/ui/Button";

export default function NotFoundPage() {
    const navigate = useNavigate();

    return (
        <AuthLayout
            title="Page not found"
            subtitle="The page you were looking for does not exist."
            footer={
                <Link to="/" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                    Back to home
                </Link>
            }
        >
            <div className="text-center">
                <p aria-hidden="true" className="text-6xl">
                    🧭
                </p>
                <p className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">404</p>
                <Button className="mt-6" onClick={() => navigate("/")}>
                    Go to home
                </Button>
            </div>
        </AuthLayout>
    );
}
