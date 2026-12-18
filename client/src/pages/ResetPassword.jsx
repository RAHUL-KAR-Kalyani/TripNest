import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.title = "Reset Password | TripNest";
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password.length < 6) {
            return toast.error("Password must be at least 6 characters");
        }
        if (password !== confirmPassword) {
            return toast.error("Passwords do not match");
        }

        try {
            setLoading(true);
            const res = await axios.post(
                `${import.meta.env.VITE_USER_ENDPOINT}/reset-password/${token}`,
                { password },
                { headers: { "Content-Type": "application/json" } }
            );

            if (res.data?.success) {
                toast.success(res.data.message);
                navigate("/login");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Invalid or expired reset link");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-dvh bg-[#FAF8F5] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200/80 shadow-sm p-7 sm:p-9">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-teal-700 mb-6"
                >
                    <ArrowLeft size={14} />
                    <span>Back to Sign In</span>
                </Link>

                <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                    Set new password
                </h1>
                <p className="text-sm text-stone-500 mt-2 mb-6">
                    Choose a strong password with at least 6 characters.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-2">
                            New Password
                        </label>
                        <div className="relative">
                            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full h-12 pl-11 pr-11 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-teal-700 cursor-pointer"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-2">
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                minLength={6}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter new password"
                                className="w-full h-12 pl-11 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 mt-2 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition disabled:opacity-60 cursor-pointer"
                    >
                        {loading ? "Updating Password..." : "Update Password"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;