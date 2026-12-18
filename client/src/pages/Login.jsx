import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { setLoading, setUser } from '../redux/authSlice';
import { toast } from 'sonner';
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
// import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        document.title = "Login Page";
    }, []);

    const { register, handleSubmit, watch } = useForm();
    const role = watch("role");

    const { loading } = useSelector(store => store.auth);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const submitHandler = async (data) => {
        try {
            dispatch(setLoading(true));

            const res = await axios.post(
                `${import.meta.env.VITE_USER_ENDPOINT}/login`,
                data,
                {
                    headers: { "Content-Type": "application/json" },
                    withCredentials: true,
                }
            );

            if (res.data.success) {
                const loggedInUser = res.data.user;
                dispatch(setUser(loggedInUser));

                navigate(
                    loggedInUser?.role === "Admin" || loggedInUser?.role === "Employee"
                        ? "/admin"
                        : loggedInUser?.role === "Visitor"
                            ? "/home"
                            : "/"
                );

                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message);
            console.error("Login error:", error.response?.data?.message);
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <div className="w-full h-dvh overflow-hidden bg-[#F6F3EE]">

            <div className="w-full h-full min-h-0 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                {/* LEFT SECTION: Destination Photography & Editorial Vibe */}
                <div className="hidden lg:flex lg:col-span-6 relative h-full min-h-0 flex-col justify-between overflow-hidden p-10 xl:p-12 text-white">

                    <img
                        src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80"
                        alt="Tropical beach coastline at golden hour"
                        className="absolute inset-0 w-full h-full object-cover scale-105"
                    />

                    <div className="absolute inset-0 bg-linear-to-t from-teal-950/90 via-slate-900/35 to-slate-950/50" />

                    {/* Top Bar: Logo + Live Location Pill */}
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold tracking-tight">
                                    Trip<span className="text-amber-300">Nest</span>
                                </h1>
                                <p className="text-[11px] capitalize italic tracking-widest text-white/75">
                                    Discover Your World! 🌎
                                </p>
                            </div>
                        </div>

                        {/* Floating Destination Tag */}
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/20 text-xs font-medium text-white/95">
                            <svg className="w-3.5 h-3.5 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            Amalfi &amp; Beyond
                        </div>
                    </div>

                    {/* Bottom Content: Headline + Travel Stats Glass Card */}
                    <div className="relative z-10 mt-auto">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 backdrop-blur-md border border-amber-300/30 text-amber-200 text-xs font-medium">
                            <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                            Your Next Adventure Awaits
                        </span>

                        <h2 className="text-4xl xl:text-5xl font-bold leading-[1.12] tracking-tight mt-5">
                            Pack your bags,
                            <span className="block text-amber-300 font-serif italic font-normal mt-1">
                                wander the world.
                            </span>
                        </h2>

                        <p className="mt-4 text-white/85 text-sm xl:text-base leading-relaxed max-w-md">
                            Handpicked destinations, seamless tour packages, and
                            unforgettable coastal and mountain getaways — all in one place.
                        </p>

                        {/* Glassmorphic Trust Bar */}
                        <div className="mt-7 grid grid-cols-3 gap-3 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                            <div>
                                <p className="text-lg font-bold text-white">120+</p>
                                <p className="text-[11px] text-white/75">Destinations</p>
                            </div>
                            <div className="border-x border-white/15 px-3">
                                <p className="text-lg font-bold text-amber-300">4.9 ★</p>
                                <p className="text-[11px] text-white/75">Traveler Rating</p>
                            </div>
                            <div className="pl-1">
                                <p className="text-lg font-bold text-white">24/7</p>
                                <p className="text-[11px] text-white/75">Trip Support</p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between text-xs text-white/60">
                            <p>© {new Date().getFullYear()} TripNest. All rights reserved.</p>
                            <p>Crafted for explorers</p>
                        </div>
                    </div>
                </div>

                {/* RIGHT SECTION: Warm, Clean Sign-In Form */}
                <div className="lg:col-span-6 relative flex h-full min-h-0 items-center justify-center overflow-y-auto p-6 sm:p-10 xl:p-14 bg-white">
                    {/* Back to Home Button */}
                    <Link
                        to="/"
                        className="absolute top-6 left-6 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50/80 hover:bg-[#F6F3EE] hover:border-teal-600/30 text-stone-600 hover:text-teal-700 text-xs sm:text-sm font-semibold transition-all duration-200 group"
                    >
                        <svg
                            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        <span>Back to Home</span>
                    </Link>

                    <div className="w-full max-w-md pt-10 lg:pt-0">

                        {/* Mobile Logo */}
                        <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-teal-700 flex items-center justify-center text-amber-300 shadow-md shadow-teal-700/20">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </div>
                            <h1 className="text-xl font-bold text-stone-900">
                                Trip<span className="text-teal-700">Nest</span>
                            </h1>
                        </div>

                        {/* Heading */}
                        <div className="mb-8">
                            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-700 mb-2">
                                <span>✈</span> Welcome Back, Explorer
                            </p>

                            <h2 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
                                Sign in to TripNest
                            </h2>

                            <p className="text-stone-500 text-sm mt-2.5">
                                Pick up right where you left off on your next itinerary.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit(submitHandler)}>

                            {/* Email */}
                            <div className="mb-5">
                                <label className="block text-sm font-semibold text-stone-700 mb-2">
                                    Email Address
                                </label>

                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="email"
                                        placeholder="name@example.com"
                                        {...register("email")}
                                        className="w-full h-12 pl-11 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-semibold text-stone-700">
                                        Password
                                    </label>
                                    <Link
                                        to="/forgot-password"
                                        className="text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>

                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </span>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        {...register("password")}
                                        className="w-full h-12 pl-11 pr-11 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-stone-400 hover:text-teal-700 transition-colors cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Role Selection */}
                            <div className="mb-7">
                                <label className="block text-sm font-semibold text-stone-700 mb-2.5">
                                    Login As
                                </label>

                                <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-stone-100/90 border border-stone-200/60">
                                    {["Admin", "Employee", "Visitor"].map((r) => (
                                        <label
                                            key={r}
                                            className={`text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-all duration-200
                                            ${role === r
                                                    ? "bg-white text-teal-700 shadow-sm ring-1 ring-teal-600/20"
                                                    : "text-stone-500 hover:text-stone-800"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                value={r}
                                                {...register("role")}
                                                className="sr-only"
                                            />
                                            {r}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <span>{loading ? "Preparing your journey..." : "Start Exploring"}</span>
                                {!loading && (
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                )}
                            </button>

                            {/* Signup */}
                            <p className="text-center text-sm text-stone-500 mt-7">
                                New to TripNest?
                                <Link
                                    to="/signup"
                                    className="text-teal-700 font-semibold hover:text-teal-800 hover:underline ml-1"
                                >
                                    Create account
                                </Link>
                            </p>

                        </form>

                        {/* Footer */}
                        <div className="mt-8 pt-6 border-t border-stone-100 flex items-center justify-center gap-2 text-xs text-stone-400">
                            <svg className="w-3.5 h-3.5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <span>Secure Login · Your Journey, Our Priority</span>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default Login;