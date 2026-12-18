import React from "react";

const PageLoader = ({ message = "Preparing your journey..." }) => {
    return (
        <div
            role="status"
            aria-live="polite"
            className="w-full min-h-dvh bg-[#FAF8F5] text-stone-900 flex flex-col items-center justify-center p-6 relative overflow-hidden select-none"
        >
            {/* Subtle Ambient Background Accents */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-teal-700/6 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-400/12 blur-3xl" />

            {/* Center Brand Card */}
            <div className="relative z-10 flex flex-col items-center text-center max-w-xs w-full">
                {/* Animated TripNest Emblem */}
                <div className="relative flex items-center justify-center mb-6">
                    {/* Outer Spinning Orbit Ring */}
                    <div className="w-20 h-20 rounded-full border-2 border-stone-200/80 border-t-teal-700 border-r-amber-400 animate-spin" />

                    {/* Inner Brand Badge (matches Login & Signup logo) */}
                    <div className="absolute w-14 h-14 rounded-2xl bg-linear-to-br from-teal-700 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-700/25">
                        <svg
                            className="w-7 h-7 text-amber-300 animate-pulse"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                            />
                        </svg>
                    </div>
                </div>

                {/* Eyebrow Tag */}
                <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    <span>Discover Your World</span>
                </p>

                {/* Wordmark */}
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Trip<span className="text-teal-700">Nest</span>
                </h1>

                {/* Status Subtitle */}
                <p className="text-xs sm:text-sm text-stone-500 mt-1.5">
                    {message}
                </p>

                {/* Indeterminate Shimmer Progress Bar */}
                <div className="w-48 h-1.5 rounded-full bg-[#ebe6df] overflow-hidden mt-6 p-0.5">
                    <div className="h-full w-1/2 rounded-full bg-linear-to-r from-teal-700 via-teal-600 to-amber-400 animate-[tripnestSlide_1.2s_ease-in-out_infinite]" />
                </div>
            </div>

            <style>{`
                @keyframes tripnestSlide {
                    0% { transform: translateX(-100%); }
                    50% { transform: translateX(60%); }
                    100% { transform: translateX(220%); }
                }
            `}</style>
        </div>
    );
};

export default PageLoader;