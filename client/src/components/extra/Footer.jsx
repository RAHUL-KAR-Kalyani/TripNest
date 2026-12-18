
import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="relative z-10 w-full bg-[#F6F3EE] px-4 sm:px-6 lg:px-8">

            <div className="w-full flex flex-wrap items-center justify-between gap-4 py-4">

                {/* Portal Info */}
                <div className="px-3 py-2.5 rounded-xl bg-white/700 text-xs text-stone-500">
                    <p className="font-semibold text-stone-800">TripNest Portal</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                        Explore · Manage · Travel
                    </p>
                </div>

                {/* Copyright */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                    <span className="font-bold text-stone-900 text-sm">
                        Trip<span className="text-teal-700">Nest</span>
                    </span>
                    <span>·</span>
                    <span>© {new Date().getFullYear()} All rights reserved.</span>
                </div>

                {/* Navigation */}
                <nav className="flex flex-wrap items-center justify-center gap-5 font-medium text-xs">
                    <Link to="/about" className="text-stone-500 hover:text-teal-700 transition">
                        About
                    </Link>
                    <Link to="/contact" className="text-stone-500 hover:text-teal-700 transition">
                        Contact
                    </Link>
                </nav>

            </div>
        </footer>
    );
};

export default Footer;
