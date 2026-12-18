import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        document.title = "Forgot Password | TripNest";
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) return toast.error("Please enter your email address");

        try {
            setLoading(true);
            const res = await axios.post(
                `${import.meta.env.VITE_USER_ENDPOINT}/forgot-password`,
                { email: email.trim() },
                { headers: { "Content-Type": "application/json" } }
            );

            if (res.data?.success) {
                setSubmitted(true);
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong");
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

                {submitted ? (
                    <div className="text-center space-y-4 py-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                            <CheckCircle2 size={24} />
                        </div>
                        <h1 className="text-2xl font-bold text-stone-900">Check your inbox</h1>
                        <p className="text-sm text-stone-500 leading-relaxed">
                            We sent a password reset link to <span className="font-semibold text-stone-800">{email}</span>. The link expires in 15 minutes.
                        </p>
                        <button
                            type="button"
                            onClick={() => setSubmitted(false)}
                            className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                        >
                            Didn&apos;t receive it? Try another email
                        </button>
                    </div>
                ) : (
                    <>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                            Forgot password?
                        </h1>
                        <p className="text-sm text-stone-500 mt-2 mb-6">
                            Enter your registered email address and we&apos;ll send you a link to reset your password.
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                        className="w-full h-12 pl-11 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition disabled:opacity-60 cursor-pointer"
                            >
                                {loading ? "Sending Reset Link..." : "Send Reset Link"}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;