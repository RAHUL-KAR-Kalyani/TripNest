import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { toast } from 'sonner';
import {
    Menu,
    X,
    PanelLeft,
    PanelLeftClose,
    ChevronDown,
    Settings,
    LogOut,
    CalendarCheck
} from 'lucide-react';
import { setUser } from '../../redux/authSlice';

const Navbar = ({ toggleSidebar, isSidebarOpen = false, closeSidebar }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    const { user } = useSelector((store) => store.auth);
    const headerRef = useRef(null);
    const dropdownRef = useRef(null);
    const avatarButtonRef = useRef(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const navLinks = [
        { name: "Home", path: "/" },
        { name: "Destinations", path: "/destinations" },
        { name: "Packages", path: "/packages" },
        ...(user
            ? [{ name: "My Bookings", path: "/bookings" }]
            : [{ name: "Bookings", path: "/bookings" }]),
        { name: "About", path: "/about" },
        // { name: "Contact", path: "/contact" },
    ];

    // Reset scroll state and close menus when navigating to a new route
    useEffect(() => {
        setIsScrolled(window.scrollY > 10);
        setIsMobileMenuOpen(false);
        setIsDropdownOpen(false);
    }, [location.pathname]);

    // Detects scroll on BOTH window and inner overflow-y-auto containers
    useEffect(() => {
        const handleScroll = (e) => {
            const target = e.target;
            const scrollTop =
                target === document || target === window
                    ? window.scrollY
                    : target.scrollTop;

            if (typeof scrollTop === "number") {
                setIsScrolled(scrollTop > 10);
            }
        };

        window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
        return () => window.removeEventListener("scroll", handleScroll, { capture: true });
    }, []);

    // Close dropdown & mobile menu when clicking/tapping outside or pressing Escape
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                avatarButtonRef.current &&
                !avatarButtonRef.current.contains(event.target)
            ) {
                setIsDropdownOpen(false);
            }

            if (headerRef.current && !headerRef.current.contains(event.target)) {
                setIsMobileMenuOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsDropdownOpen(false);
                setIsMobileMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleSidebarToggle = () => {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
        toggleSidebar?.();
    };

    const toggleDropdown = () => {
        setIsDropdownOpen((prev) => !prev);
        setIsMobileMenuOpen(false);
        closeSidebar?.();
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen((prev) => !prev);
        setIsDropdownOpen(false);
        closeSidebar?.();
    };

    const handleLogout = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_USER_ENDPOINT}/logout`, { withCredentials: true });
            if (res.data.success) {
                dispatch(setUser(null));
                setIsDropdownOpen(false);
                setIsMobileMenuOpen(false);
                closeSidebar?.();
                navigate("/");
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Logout failed");
        }
    };

    const showSolidHeader = isScrolled || isMobileMenuOpen;

    return (
        <header
            ref={headerRef}
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-in-out no-print ${showSolidHeader
                    ? "bg-[#F6F3EE]/95 backdrop-blur-xl border-b border-teal-900/10 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
                    : "bg-[#F6F3EE]/95 border-b border-transparent shadow-none"
                }`}
        >
            <div className="flex items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 h-16">
                {/* Left Section: Sidebar Toggle + TripNest Logo */}
                <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                    {toggleSidebar && (
                        <button type="button" onClick={handleSidebarToggle} aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"} aria-expanded={isSidebarOpen}
                            className="p-2 rounded-xl text-teal-900 hover:bg-teal-900/10 transition md:hidden cursor-pointer">
                            {isSidebarOpen ? <PanelLeftClose size={22} /> : <PanelLeft size={22} />}
                        </button>
                    )}

                    <Link to="/" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-700 flex items-center justify-center text-amber-300 shadow-md shadow-teal-700/20 group-hover:bg-teal-800 group-hover:scale-105 transition-all duration-200">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </div>

                        <div className="leading-tight">
                            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-stone-900">
                                Trip<span className="text-teal-700">Nest</span>
                            </h1>
                            <p className="hidden lg:block text-[10px] font-semibold capitalize italic tracking-widest text-stone-500">
                                Curated Escapes
                            </p>
                        </div>
                    </Link>
                </div>

                {/* Center Section: Responsive Desktop & Tablet NavLinks */}
                <nav aria-label="Primary navigation"
                    className={`hidden md:flex items-center gap-0.5 lg:gap-1 p-1 rounded-2xl transition-all duration-300 ${isScrolled
                            ? "bg-stone-200/60 border border-stone-200/80" : "bg-white/40 backdrop-blur-md border border-white/40"}`}>
                    {navLinks.map((link) => (
                        <NavLink key={link.path} to={link.path} end={link.path === "/"}
                            className={({ isActive }) =>
                                `px-2.5 lg:px-4 py-1.5 rounded-xl text-xs lg:text-sm whitespace-nowrap transition-all duration-200 ${isActive
                                    ? "bg-white text-teal-800 font-semibold shadow-xs ring-1 ring-teal-700/10"
                                    : "text-stone-700 font-medium hover:text-teal-800 hover:bg-white/70"
                                }`
                            }
                        >
                            {link.name}
                        </NavLink>
                    ))}
                </nav>

                {/* Right Section: Auth Links / User Pill + Mobile Nav Toggle */}
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    {!user && (
                        <div className="hidden sm:flex items-center gap-2">
                            <Link
                                to="/login"
                                className="text-sm font-semibold text-stone-700 hover:text-teal-800 transition px-3.5 py-2 rounded-xl hover:bg-teal-700/10"
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="px-4 py-2 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold transition-all shadow-md shadow-teal-700/20 active:scale-[0.98]"
                            >
                                Sign up
                            </Link>
                        </div>
                    )}

                    {user && (
                        <div className="relative">
                            {/* User Pill Trigger */}
                            <button ref={avatarButtonRef} type="button" onClick={toggleDropdown}
                                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-white/85 hover:bg-white border border-stone-200/80 hover:border-teal-700/30 shadow-xs transition-all cursor-pointer">
                                <div className="w-8 h-8 rounded-full overflow-hidden border border-teal-700/20">
                                    <img src="/userAvatar.png" alt="User" className="w-full h-full object-cover" />
                                </div>

                                <span className="hidden sm:block text-xs font-semibold text-stone-700 max-w-28 truncate">
                                    {user?.name || user?.email?.split("@")[0]}
                                </span>

                                <ChevronDown
                                    size={15}
                                    className={`text-stone-500 transition-transform duration-200 ${isDropdownOpen ? "rotate-180 text-teal-700" : ""
                                        }`}
                                />
                            </button>

                            {/* User Dropdown */}
                            {isDropdownOpen && (
                                <div
                                    ref={dropdownRef}
                                    className="absolute right-0 mt-2.5 w-60 bg-white/95 backdrop-blur-xl border border-stone-200/80 rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.12)] overflow-hidden"
                                >
                                    <div className="px-4 py-3 bg-[#F6F3EE]/80 border-b border-stone-200/70">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                            Signed in as
                                        </p>
                                        <p className="font-semibold text-sm text-stone-900 truncate mt-0.5">
                                            {user?.email}
                                        </p>
                                    </div>

                                    <ul className="p-1.5 text-sm space-y-0.5">
                                        <li>
                                            <Link
                                                to="/bookings"
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-stone-700 hover:bg-[#F6F3EE] hover:text-teal-800 font-medium transition"
                                            >
                                                <CalendarCheck size={16} className="text-teal-700" />
                                                My Bookings
                                            </Link>
                                        </li>

                                        <li>
                                            <Link
                                                to="/profile"
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-stone-700 hover:bg-[#F6F3EE] hover:text-teal-800 font-medium transition"
                                            >
                                                <Settings size={16} className="text-teal-700" />
                                                Settings
                                            </Link>
                                        </li>

                                        <li>
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-red-50 text-red-600 font-medium transition cursor-pointer"
                                            >
                                                <LogOut size={16} />
                                                Logout
                                            </button>
                                        </li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Mobile Navigation Toggle (< md) */}
                    <button
                        type="button"
                        onClick={toggleMobileMenu}
                        aria-label="Toggle navigation menu"
                        aria-expanded={isMobileMenuOpen}
                        className="md:hidden p-2 rounded-xl bg-white/80 hover:bg-white border border-stone-200/80 text-stone-700 hover:text-teal-800 transition cursor-pointer"
                    >
                        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Drawer (< md) */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-[#FAF8F5] border-t border-stone-200/80 px-4 pt-3 pb-5 shadow-lg space-y-3">
                    <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/"}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={({ isActive }) =>
                                    `px-4 py-2.5 rounded-xl text-sm transition-all ${isActive
                                        ? "bg-teal-700 text-white font-semibold shadow-xs"
                                        : "text-stone-700 font-medium hover:bg-[#F6F3EE] hover:text-teal-800"
                                    }`
                                }
                            >
                                {link.name}
                            </NavLink>
                        ))}
                    </nav>

                    {!user && (
                        <div className="sm:hidden grid grid-cols-2 gap-2.5 pt-3 border-t border-stone-200/80">
                            <Link
                                to="/login"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="py-2.5 rounded-xl border border-stone-200 bg-white text-center text-sm font-semibold text-stone-700 hover:text-teal-800"
                            >
                                Login
                            </Link>
                            <Link
                                to="/signup"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 text-center text-sm font-semibold text-white shadow-sm"
                            >
                                Sign up
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
};

export default Navbar;