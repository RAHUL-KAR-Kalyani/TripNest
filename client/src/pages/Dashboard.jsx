import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    Calendar,
    MapPin,
    Clock,
    Users,
    Ticket,
    Compass,
    ArrowRight,
    CheckCircle2,
    Hourglass,
    Wallet,
    Sparkles,
    UserCog,
    RefreshCw,
    PlaneTakeoff
} from "lucide-react";

import useGetAllPackage from "../hooks/useGetAllPackage";
import useGetAllDestination from "../hooks/useGetAllDestination";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80";

const STATUS_BADGE = {
    Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const formatINR = (val) =>
    `₹${Math.round(Number(val) || 0).toLocaleString("en-IN")}`;

const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const Dashboard = () => {
    useGetAllPackage();
    useGetAllDestination();

    const user = useSelector((store) => store?.auth?.user);
    const packages = useSelector((store) => store?.package?.packages) || [];
    const destinations =
        useSelector((store) => store?.destination?.destinations) || [];

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        document.title = "My Travel Dashboard | TripNest";
    }, []);

    const fetchMyBookings = useCallback(async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `${import.meta.env.VITE_BOOKING_ENDPOINT}/my-bookings`,
                { withCredentials: true }
            );
            if (res?.data?.success) {
                setBookings(res?.data?.bookings || []);
            }
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Failed to load dashboard data"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMyBookings();
    }, [fetchMyBookings]);

    // Single-pass traveler metrics + next upcoming trip
    const summary = useMemo(() => {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        let upcomingCount = 0;
        let completedCount = 0;
        let pendingCount = 0;
        let totalSpent = 0;
        let nextTrip = null;

        bookings.forEach((b) => {
            if (!b) return;
            const status = b?.bookingStatus;
            const amt = Number(b?.totalAmount) || 0;
            const travelDate = b?.travelDate ? new Date(b.travelDate) : null;
            const isValidDate =
                travelDate && !Number.isNaN(travelDate.getTime());

            if (status === "Pending" || b?.paymentStatus === "Pending") {
                if (status !== "Cancelled") pendingCount++;
            }

            if (status !== "Cancelled") {
                totalSpent += amt;

                if (isValidDate && travelDate >= startOfToday) {
                    upcomingCount++;
                    if (
                        !nextTrip ||
                        travelDate < new Date(nextTrip.travelDate)
                    ) {
                        nextTrip = b;
                    }
                } else if (isValidDate && travelDate < startOfToday) {
                    completedCount++;
                }
            }
        });

        let daysUntilNext = null;
        if (nextTrip?.travelDate) {
            const diffMs =
                new Date(nextTrip.travelDate).setHours(0, 0, 0, 0) -
                startOfToday.getTime();
            daysUntilNext = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
        }

        return {
            totalBookings: bookings.length,
            upcomingCount,
            completedCount,
            pendingCount,
            totalSpent,
            nextTrip,
            daysUntilNext,
            recentBookings: bookings.slice(0, 4),
        };
    }, [bookings]);

    // Recommended packages (exclude already booked package IDs when possible)
    const recommendedPackages = useMemo(() => {
        const bookedPkgIds = new Set(
            bookings
                .map((b) =>
                    typeof b?.package === "object" ? b?.package?._id : b?.package
                )
                .filter(Boolean)
        );

        const active = packages.filter((p) => p?.isActive !== false);
        const unbooked = active.filter((p) => !bookedPkgIds.has(p?._id));
        const pool = unbooked.length >= 3 ? unbooked : active;

        return pool.slice(0, 3);
    }, [packages, bookings]);

    const firstName =
        user?.name?.trim()?.split(" ")?.[0] ||
        user?.email?.split("@")?.[0] ||
        "Traveler";

    const kpiCards = [
        {
            label: "Upcoming Trips",
            value: summary.upcomingCount,
            sub:
                summary.daysUntilNext !== null
                    ? summary.daysUntilNext === 0
                        ? "Departing today!"
                        : `Next trip in ${summary.daysUntilNext} ${summary.daysUntilNext === 1 ? "day" : "days"}`
                    : "No upcoming departures",
            iconBg: "bg-teal-50 text-teal-700",
            Icon: PlaneTakeoff,
        },
        {
            label: "Completed Escapes",
            value: summary.completedCount,
            sub: `${summary.totalBookings} total reservations`,
            iconBg: "bg-emerald-50 text-emerald-700",
            Icon: CheckCircle2,
        },
        {
            label: "Pending Action",
            value: summary.pendingCount,
            sub: "Awaiting confirmation or payment",
            iconBg: "bg-amber-50 text-amber-600",
            Icon: Hourglass,
        },
        {
            label: "Total Travel Spend",
            value: formatINR(summary.totalSpent),
            sub: "Across active & past trips",
            iconBg: "bg-indigo-50 text-indigo-600",
            Icon: Wallet,
        },
    ];

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* TOP WELCOME BANNER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Traveler Hub
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                            Welcome back, {firstName}
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Track your upcoming itineraries, manage reservations, and discover your next destination.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={fetchMyBookings}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
                        >
                            <RefreshCw
                                size={15}
                                className={loading ? "animate-spin text-teal-700" : ""}
                            />
                            <span>Refresh</span>
                        </button>

                        <Link
                            to="/bookings"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-800 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition"
                        >
                            <Ticket size={15} className="text-teal-700" />
                            <span>My Bookings</span>
                        </Link>

                        <Link
                            to="/packages"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                        >
                            <span>Explore Packages</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
                {/* KPI SUMMARY CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    {kpiCards.map(({ label, value, sub, iconBg, Icon }) => (
                        <div
                            key={label}
                            className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                                    {label}
                                </span>
                                <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}
                                >
                                    <Icon size={19} />
                                </div>
                            </div>
                            <p className="text-2xl sm:text-3xl font-bold text-stone-900 mt-3">
                                {loading ? "—" : value}
                            </p>
                            <p className="text-xs text-stone-500 mt-1.5">{sub}</p>
                        </div>
                    ))}
                </div>

                {/* NEXT UPCOMING TRIP + QUICK SHORTCUTS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Next Trip Spotlight */}
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden flex flex-col">
                        <div className="px-6 py-4 bg-[#F6F3EE] border-b border-stone-200/70 flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Next Upcoming Adventure
                            </span>
                            {summary.daysUntilNext !== null && (
                                <span className="px-3 py-1 rounded-full bg-amber-300 text-teal-950 text-xs font-bold">
                                    {summary.daysUntilNext === 0
                                        ? "Departing Today"
                                        : `In ${summary.daysUntilNext} ${summary.daysUntilNext === 1 ? "Day" : "Days"}`}
                                </span>
                            )}
                        </div>

                        {loading ? (
                            <div className="p-6 animate-pulse grid grid-cols-1 sm:grid-cols-12 gap-5">
                                <div className="sm:col-span-5 h-48 bg-stone-200 rounded-xl" />
                                <div className="sm:col-span-7 space-y-3">
                                    <div className="h-4 w-28 bg-stone-200 rounded-full" />
                                    <div className="h-6 w-3/4 bg-stone-200 rounded-lg" />
                                    <div className="h-4 w-1/2 bg-stone-100 rounded-lg" />
                                    <div className="h-10 w-36 bg-stone-200 rounded-xl mt-4" />
                                </div>
                            </div>
                        ) : summary.nextTrip ? (
                            <div className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center flex-1">
                                <div className="sm:col-span-5 relative h-48 sm:h-52 rounded-xl overflow-hidden bg-stone-100">
                                    <img
                                        src={
                                            summary.nextTrip?.package?.images?.[0] ||
                                            FALLBACK_IMAGE
                                        }
                                        alt={
                                            summary.nextTrip?.package?.name ||
                                            "Upcoming Trip"
                                        }
                                        className="w-full h-full object-cover"
                                    />
                                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-amber-300 text-xs font-mono font-bold">
                                        {summary.nextTrip?.bookingCode}
                                    </span>
                                </div>

                                <div className="sm:col-span-7 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${STATUS_BADGE[
                                                summary.nextTrip?.bookingStatus
                                                ] || STATUS_BADGE.Pending
                                                }`}
                                        >
                                            {summary.nextTrip?.bookingStatus}
                                        </span>
                                        <span className="text-xs text-stone-400">
                                            • {summary.nextTrip?.paymentMethod} (
                                            {summary.nextTrip?.paymentStatus})
                                        </span>
                                    </div>

                                    <h2 className="text-xl font-bold text-stone-900">
                                        {summary.nextTrip?.package?.name ||
                                            "Curated Tour Package"}
                                    </h2>

                                    {summary.nextTrip?.package?.location && (
                                        <p className="text-xs sm:text-sm text-teal-700 font-medium flex items-center gap-1.5 capitalize">
                                            <MapPin size={14} />
                                            {summary.nextTrip.package.location}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm text-stone-600">
                                        <span className="inline-flex items-center gap-1.5 font-medium">
                                            <Calendar
                                                size={14}
                                                className="text-teal-700"
                                            />
                                            {formatDate(
                                                summary.nextTrip?.travelDate
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 font-medium">
                                            <Users
                                                size={14}
                                                className="text-teal-700"
                                            />
                                            {summary.nextTrip?.numberOfTravelers}{" "}
                                            {summary.nextTrip?.numberOfTravelers === 1
                                                ? "Traveler"
                                                : "Travelers"}
                                        </span>
                                        {summary.nextTrip?.package?.duration && (
                                            <span className="inline-flex items-center gap-1.5 font-medium">
                                                <Clock
                                                    size={14}
                                                    className="text-teal-700"
                                                />
                                                {
                                                    summary.nextTrip.package
                                                        .duration.days
                                                }
                                                D /{" "}
                                                {
                                                    summary.nextTrip.package
                                                        .duration.nights
                                                }
                                                N
                                            </span>
                                        )}
                                    </div>

                                    <div className="pt-3 flex flex-wrap items-center gap-3">
                                        <Link
                                            to="/bookings"
                                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold transition"
                                        >
                                            <span>Manage Reservation</span>
                                            <ArrowRight size={14} />
                                        </Link>

                                        {summary.nextTrip?.package?._id && (
                                            <Link
                                                to={`/package/${summary.nextTrip.package._id}`}
                                                className="px-4 py-2.5 rounded-xl border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition"
                                            >
                                                View Itinerary
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
                                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
                                    <Compass size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-stone-900">
                                    No upcoming trips scheduled
                                </h3>
                                <p className="text-sm text-stone-500 mt-1 max-w-md">
                                    Ready for a break? Browse our curated tour packages across{" "}
                                    {destinations.length > 0
                                        ? `${destinations.length} destinations`
                                        : "top destinations"}{" "}
                                    and lock in your next escape.
                                </p>
                                <Link
                                    to="/packages"
                                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                                >
                                    <span>Browse Tour Packages</span>
                                    <ArrowRight size={15} />
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Quick Navigation Card */}
                    <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 flex flex-col justify-between space-y-5">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Quick Actions
                            </h2>
                            <p className="text-base font-bold text-stone-900 mt-1">
                                Manage Your Account
                            </p>

                            <div className="mt-4 space-y-2.5">
                                {[
                                    {
                                        to: "/bookings",
                                        title: "All Reservations",
                                        desc: "View vouchers, status & cancellations",
                                        Icon: Ticket,
                                    },
                                    {
                                        to: "/destinations",
                                        title: "Explore Destinations",
                                        desc: `${destinations.length || "Curated"} regions to discover`,
                                        Icon: MapPin,
                                    },
                                    {
                                        to: "/profile",
                                        title: "Profile & Preferences",
                                        desc: user?.email || "Update your traveler info",
                                        Icon: UserCog,
                                    },
                                ].map(({ to, title, desc, Icon }) => (
                                    <Link
                                        key={to}
                                        to={to}
                                        className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F6F3EE] border border-stone-200/70 hover:border-teal-600/30 transition group"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                                <Icon size={17} />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-stone-900 group-hover:text-teal-700 transition">
                                                    {title}
                                                </p>
                                                <p className="text-xs text-stone-500 truncate">
                                                    {desc}
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowRight
                                            size={15}
                                            className="text-stone-400 group-hover:text-teal-700 group-hover:translate-x-0.5 transition shrink-0"
                                        />
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-teal-900 text-white text-xs leading-relaxed">
                            <p className="font-bold text-amber-300">
                                Need itinerary assistance?
                            </p>
                            <p className="text-white/80 mt-0.5">
                                Our TripNest travel desk is available 24/7 for date changes and custom group requests.
                            </p>
                        </div>
                    </div>
                </div>

                {/* RECENT BOOKINGS TABLE */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                    <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Reservation History
                            </h2>
                            <p className="text-base font-bold text-stone-900 mt-0.5">
                                Recent Bookings
                            </p>
                        </div>

                        <Link
                            to="/bookings"
                            className="text-xs font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
                        >
                            <span>View All Bookings</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="p-6 space-y-3 animate-pulse">
                            {[1, 2, 3].map((n) => (
                                <div
                                    key={n}
                                    className="h-12 bg-stone-100 rounded-xl w-full"
                                />
                            ))}
                        </div>
                    ) : summary.recentBookings.length === 0 ? (
                        <div className="p-10 text-center text-sm text-stone-500">
                            You haven't made any bookings yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F6F3EE] border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                        <th className="py-3 px-6">Ref Code</th>
                                        <th className="py-3 px-4">Package</th>
                                        <th className="py-3 px-4">Departure</th>
                                        <th className="py-3 px-4">Travelers</th>
                                        <th className="py-3 px-4">Amount</th>
                                        <th className="py-3 px-6 text-right">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100 text-sm">
                                    {summary.recentBookings.map((b, idx) => (
                                        <tr
                                            key={b?._id || idx}
                                            className="hover:bg-[#FAF8F5]/80 transition-colors"
                                        >
                                            <td className="py-3.5 px-6 font-mono text-xs font-bold text-teal-800">
                                                {b?.bookingCode || "—"}
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {b?.package?._id ? (
                                                    <Link
                                                        to={`/package/${b.package._id}`}
                                                        className="font-bold text-stone-900 hover:text-teal-700 transition"
                                                    >
                                                        {b?.package?.name}
                                                    </Link>
                                                ) : (
                                                    <span className="font-bold text-stone-900">
                                                        {b?.package?.name ||
                                                            "Tour Package"}
                                                    </span>
                                                )}
                                                {b?.package?.location && (
                                                    <p className="text-xs text-stone-400 capitalize">
                                                        {b.package.location}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                                                {formatDate(b?.travelDate)}
                                            </td>
                                            <td className="py-3.5 px-4 text-stone-600">
                                                {b?.numberOfTravelers ?? 1}
                                            </td>
                                            <td className="py-3.5 px-4 font-bold text-stone-900 whitespace-nowrap">
                                                {formatINR(b?.totalAmount)}
                                            </td>
                                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-bold ${STATUS_BADGE[
                                                        b?.bookingStatus
                                                        ] || STATUS_BADGE.Pending
                                                        }`}
                                                >
                                                    {b?.bookingStatus || "Pending"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* RECOMMENDED PACKAGES */}
                {recommendedPackages.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                    Curated For You
                                </p>
                                <h2 className="text-xl font-bold text-stone-900 mt-0.5">
                                    Recommended Escapes
                                </h2>
                            </div>

                            <Link
                                to="/packages"
                                className="text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
                            >
                                <span>Explore All</span>
                                <ArrowRight size={15} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {recommendedPackages.map((pkg, idx) => {
                                const hasDiscount =
                                    pkg?.discountedPrice !== null &&
                                    pkg?.discountedPrice !== undefined &&
                                    pkg.discountedPrice < pkg?.price;
                                const finalPrice = hasDiscount
                                    ? pkg.discountedPrice
                                    : pkg?.price;

                                return (
                                    <Link
                                        key={pkg?._id || idx}
                                        to={`/package/${pkg?._id}`}
                                        className="group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col"
                                    >
                                        <div className="relative h-44 bg-stone-100 overflow-hidden">
                                            <img
                                                src={
                                                    pkg?.images?.[0] ||
                                                    FALLBACK_IMAGE
                                                }
                                                alt={pkg?.name || "Package"}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                            {pkg?.isFeatured && (
                                                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-300 text-teal-950 text-[11px] font-bold">
                                                    <Sparkles size={11} />
                                                    Featured
                                                </span>
                                            )}
                                        </div>

                                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-stone-500 flex items-center gap-1 capitalize">
                                                    <MapPin
                                                        size={12}
                                                        className="text-teal-700 shrink-0"
                                                    />
                                                    <span className="truncate">
                                                        {pkg?.location ||
                                                            pkg?.destination?.name ||
                                                            "Curated Destination"}
                                                    </span>
                                                </p>
                                                <h3 className="text-base font-bold text-stone-900 group-hover:text-teal-700 transition mt-1 line-clamp-1">
                                                    {pkg?.name}
                                                </h3>
                                            </div>

                                            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                                                <span className="text-xs text-stone-500 flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {pkg?.duration?.days ?? 1}D /{" "}
                                                    {pkg?.duration?.nights ?? 0}N
                                                </span>
                                                <span className="text-sm font-bold text-teal-800">
                                                    {formatINR(finalPrice)}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;