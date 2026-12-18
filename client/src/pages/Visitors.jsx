import React, { useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Users, Search, Mail, Phone, MapPin, Calendar, UserCheck, Ticket, Eye, X, RefreshCw, Globe, FileText, ShieldCheck, User } from "lucide-react";
import useGetAllVisitor from "../hooks/useGetAllVisitor";

const STATUS_BADGE = {
    Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const formatDate = (dateStr) => {
    if (!dateStr) return "Not provided";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const formatINR = (val) =>
    `₹${Math.round(Number(val) || 0).toLocaleString("en-IN")}`;

const Visitors = () => {
    const { refetch } = useGetAllVisitor() || {};

    const visitors = useSelector((store) => store?.visitor?.visitors);
    const totalVisitors =
        useSelector((store) => store?.visitor?.totalVisitors) ?? visitors.length;
    const loading = Boolean(useSelector((store) => store?.visitor?.loading));

    // Search & Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [genderFilter, setGenderFilter] = useState("All");
    const [bookingFilter, setBookingFilter] = useState("All");

    // Selected Visitor for Detail Modal
    const [selectedVisitor, setSelectedVisitor] = useState(null);

    useEffect(() => {
        document.title = "Registered Visitors | TripNest Admin";
    }, []);

    // Summary KPIs
    const metrics = useMemo(() => {
        const now = new Date();
        let joinedThisMonth = 0;
        let withBookings = 0;
        let completedProfiles = 0;

        visitors.forEach((v) => {
            if (!v) return;

            const created = v?.createdAt ? new Date(v.createdAt) : null;
            if (created && !Number.isNaN(created.getTime()) && created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()) {
                joinedThisMonth++;
            }

            if ((v?.totalBookings ?? 0) > 0) {
                withBookings++;
            }

            if (v?.country || v?.address || v?.passportNumber || v?.aadharNumber) {
                completedProfiles++;
            }
        });

        return {
            total: totalVisitors,
            joinedThisMonth,
            withBookings,
            completedProfiles,
        };
    }, [visitors, totalVisitors]);

    // Filtered Visitors
    const filteredVisitors = useMemo(() => {
        return visitors.filter((v) => {
            if (!v) return false;

            if (genderFilter !== "All" && v?.gender !== genderFilter) {
                return false;
            }

            if (bookingFilter === "Booked" && (v?.totalBookings ?? 0) === 0) {
                return false;
            }
            if (bookingFilter === "NoBookings" && (v?.totalBookings ?? 0) > 0) {
                return false;
            }

            if (!searchQuery.trim()) return true;

            const q = searchQuery.toLowerCase();
            return (
                v?.name?.toLowerCase()?.includes(q) ||
                v?.email?.toLowerCase()?.includes(q) ||
                v?.phone?.toLowerCase()?.includes(q) ||
                v?.country?.toLowerCase()?.includes(q) ||
                v?.address?.toLowerCase()?.includes(q)
            );
        });
    }, [visitors, genderFilter, bookingFilter, searchQuery]);

    const kpiCards = [
        {
            label: "Total Visitors",
            value: metrics.total,
            sub: "All registered visitor accounts",
            iconBg: "bg-teal-50 text-teal-700",
            Icon: Users,
        },
        {
            label: "Joined This Month",
            value: metrics.joinedThisMonth,
            sub: "New visitor registrations",
            iconBg: "bg-amber-50 text-amber-600",
            Icon: UserCheck,
        },
        {
            label: "Visitors With Bookings",
            value: metrics.withBookings,
            sub: "Converted to trip reservations",
            iconBg: "bg-emerald-50 text-emerald-700",
            Icon: Ticket,
        },
        {
            label: "Completed Profiles",
            value: metrics.completedProfiles,
            sub: "Added address, country, or ID",
            iconBg: "bg-indigo-50 text-indigo-600",
            Icon: ShieldCheck,
        },
    ];

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* TOP HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            User Directory
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                            Registered Visitors
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            View all registered visitors, contact information, profile details, and booking activity.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => refetch?.()}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer self-start sm:self-auto"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin text-teal-700" : ""}
                        />
                        <span>Refresh</span>
                    </button>
                </div>
            </section>

            <div className="w-full px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
                {/* KPI CARDS */}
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

                {/* SEARCH & FILTER BAR */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                    <div className="relative w-full xl:w-80">
                        <Search
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search name, email, phone, country..."
                            className="w-full h-10 pl-10 pr-8 rounded-xl border border-stone-200 bg-stone-50/70 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-teal-600 focus:bg-white"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
                            <span>Gender:</span>
                            <select
                                value={genderFilter}
                                onChange={(e) => setGenderFilter(e.target.value)}
                                className="h-9 px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] text-stone-800 text-xs font-semibold outline-none focus:border-teal-600 cursor-pointer"
                            >
                                <option value="All">All Genders</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Prefer not to say">
                                    Prefer not to say
                                </option>
                            </select>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
                            <span>Activity:</span>
                            <select
                                value={bookingFilter}
                                onChange={(e) => setBookingFilter(e.target.value)}
                                className="h-9 px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] text-stone-800 text-xs font-semibold outline-none focus:border-teal-600 cursor-pointer"
                            >
                                <option value="All">
                                    All Visitors ({totalVisitors})
                                </option>
                                <option value="Booked">Has Bookings</option>
                                <option value="NoBookings">No Bookings Yet</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* VISITORS TABLE */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                    <div className="px-5 py-3.5 bg-[#F6F3EE]/60 border-b border-stone-200/70 flex items-center justify-between text-xs text-stone-500">
                        <span>
                            Showing{" "}
                            <strong className="text-stone-900">
                                {filteredVisitors.length}
                            </strong>{" "}
                            of{" "}
                            <strong className="text-stone-900">
                                {totalVisitors}
                            </strong>{" "}
                            visitors
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F6F3EE] border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                    <th className="py-3.5 px-4">Visitor</th>
                                    <th className="py-3.5 px-4">Contact Info</th>
                                    <th className="py-3.5 px-4">
                                        Country &amp; Address
                                    </th>
                                    <th className="py-3.5 px-4">
                                        Gender &amp; DOB
                                    </th>
                                    <th className="py-3.5 px-4">Bookings</th>
                                    <th className="py-3.5 px-4 text-right">
                                        Details
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-100 text-sm">
                                {loading &&
                                    [1, 2, 3, 4].map((n) => (
                                        <tr key={n} className="animate-pulse">
                                            <td colSpan={6} className="p-4">
                                                <div className="h-12 bg-stone-100 rounded-xl w-full" />
                                            </td>
                                        </tr>
                                    ))}

                                {!loading && filteredVisitors.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-12 text-center text-stone-500 text-sm"
                                        >
                                            No visitors match the current filters.
                                        </td>
                                    </tr>
                                )}

                                {!loading &&
                                    filteredVisitors.map((visitor, idx) => {
                                        const initials =
                                            visitor?.name
                                                ?.trim()
                                                ?.split(" ")
                                                ?.slice(0, 2)
                                                ?.map((n) => n?.[0]?.toUpperCase())
                                                ?.join("") || "V";

                                        return (
                                            <tr
                                                key={visitor?._id || idx}
                                                onClick={() =>
                                                    setSelectedVisitor(visitor)
                                                }
                                                className="hover:bg-[#FAF8F5]/90 transition-colors cursor-pointer"
                                            >
                                                {/* Name & Joined Date */}
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3 min-w-44">
                                                        <div className="w-10 h-10 rounded-full bg-teal-700 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
                                                            {initials}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-stone-900 truncate">
                                                                {visitor?.name ||
                                                                    "Unnamed Visitor"}
                                                            </p>
                                                            <p className="text-[11px] text-stone-400">
                                                                Joined{" "}
                                                                {formatDate(
                                                                    visitor?.createdAt
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Email & Phone */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <p className="text-xs font-medium text-stone-800 flex items-center gap-1.5">
                                                        <Mail
                                                            size={12}
                                                            className="text-teal-700 shrink-0"
                                                        />
                                                        <span>
                                                            {visitor?.email || "—"}
                                                        </span>
                                                    </p>
                                                    <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-1">
                                                        <Phone
                                                            size={12}
                                                            className="text-stone-400 shrink-0"
                                                        />
                                                        <span>
                                                            {visitor?.phone || "—"}
                                                        </span>
                                                    </p>
                                                </td>

                                                {/* Country & Address */}
                                                <td className="py-4 px-4">
                                                    <p className="text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                                                        <Globe
                                                            size={12}
                                                            className="text-teal-700 shrink-0"
                                                        />
                                                        <span>
                                                            {visitor?.country ||
                                                                "Not specified"}
                                                        </span>
                                                    </p>
                                                    <p className="text-xs text-stone-400 truncate max-w-52 mt-0.5">
                                                        {visitor?.address ||
                                                            "No address added"}
                                                    </p>
                                                </td>

                                                {/* Gender & DOB */}
                                                <td className="py-4 px-4 whitespace-nowrap text-xs">
                                                    <p className="font-medium text-stone-700">
                                                        {visitor?.gender || "—"}
                                                    </p>
                                                    <p className="text-stone-400 mt-0.5">
                                                        {visitor?.dateOfBirth
                                                            ? formatDate(
                                                                visitor.dateOfBirth
                                                            )
                                                            : "DOB not set"}
                                                    </p>
                                                </td>

                                                {/* Bookings Summary */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${(visitor?.totalBookings ??
                                                            0) > 0
                                                            ? "bg-teal-50 text-teal-800 border border-teal-200"
                                                            : "bg-stone-100 text-stone-500"
                                                            }`}
                                                    >
                                                        {visitor?.totalBookings ??
                                                            0}{" "}
                                                        {(visitor?.totalBookings ??
                                                            0) === 1
                                                            ? "Trip"
                                                            : "Trips"}
                                                    </span>
                                                    {(visitor?.totalSpent ?? 0) >
                                                        0 && (
                                                            <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                                                                {formatINR(
                                                                    visitor.totalSpent
                                                                )}
                                                            </p>
                                                        )}
                                                </td>

                                                {/* View Details Button */}
                                                <td
                                                    className="py-4 px-4 whitespace-nowrap text-right"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedVisitor(
                                                                visitor
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                                                    >
                                                        <Eye size={13} />
                                                        <span>View</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* VISITOR DETAILS MODAL */}
            {selectedVisitor && (
                <div
                    onClick={() => setSelectedVisitor(null)}
                    className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full shadow-2xl overflow-hidden my-auto"
                    >
                        {/* Modal Header */}
                        <div className="px-6 py-5 bg-[#F6F3EE] border-b border-stone-200/80 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-2xl bg-teal-700 text-amber-300 font-bold text-base flex items-center justify-center shrink-0">
                                    {selectedVisitor?.name
                                        ?.trim()
                                        ?.split(" ")
                                        ?.slice(0, 2)
                                        ?.map((n) => n?.[0]?.toUpperCase())
                                        ?.join("") || "V"}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-xl font-bold text-stone-900">
                                            {selectedVisitor?.name ||
                                                "Visitor Details"}
                                        </h2>
                                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold">
                                            {selectedVisitor?.role || "Visitor"}
                                        </span>
                                    </div>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Registered on{" "}
                                        {formatDate(selectedVisitor?.createdAt)}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedVisitor(null)}
                                className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-white transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                            {/* Personal & Contact Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                {[
                                    {
                                        label: "Email Address",
                                        value: selectedVisitor?.email || "—",
                                        Icon: Mail,
                                    },
                                    {
                                        label: "Phone Number",
                                        value: selectedVisitor?.phone || "—",
                                        Icon: Phone,
                                    },
                                    {
                                        label: "Country",
                                        value:
                                            selectedVisitor?.country ||
                                            "Not provided",
                                        Icon: Globe,
                                    },
                                    {
                                        label: "Gender",
                                        value:
                                            selectedVisitor?.gender ||
                                            "Not provided",
                                        Icon: User,
                                    },
                                    {
                                        label: "Date of Birth",
                                        value: selectedVisitor?.dateOfBirth
                                            ? formatDate(
                                                selectedVisitor.dateOfBirth
                                            )
                                            : "Not provided",
                                        Icon: Calendar,
                                    },
                                    {
                                        label: "Total Spend",
                                        value: `${formatINR(selectedVisitor?.totalSpent)} (${selectedVisitor?.totalBookings ?? 0} bookings)`,
                                        Icon: Ticket,
                                    },
                                ].map(({ label, value, Icon }) => (
                                    <div
                                        key={label}
                                        className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/70 flex items-start gap-3"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                            <Icon size={15} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                {label}
                                            </p>
                                            <p className="text-sm font-semibold text-stone-900 break-all mt-0.5">
                                                {value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Full Address */}
                            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70 flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <MapPin size={15} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                        Address
                                    </p>
                                    <p className="text-sm font-medium text-stone-800 mt-0.5">
                                        {selectedVisitor?.address ||
                                            "No address provided"}
                                    </p>
                                </div>
                            </div>

                            {/* Travel Identity Documents */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div className="p-3.5 rounded-2xl bg-[#F6F3EE] border border-stone-200/70 flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white text-teal-700 flex items-center justify-center shrink-0">
                                        <FileText size={15} />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                            Passport Number
                                        </p>
                                        <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                                            {selectedVisitor?.passportNumber ||
                                                "Not provided"}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-3.5 rounded-2xl bg-[#F6F3EE] border border-stone-200/70 flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-white text-teal-700 flex items-center justify-center shrink-0">
                                        <ShieldCheck size={15} />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                            Aadhar Number
                                        </p>
                                        <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                                            {selectedVisitor?.aadharNumber ||
                                                "Not provided"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Visitor's Booking History */}
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                        Booking History (
                                        {selectedVisitor?.bookings?.length ?? 0})
                                    </p>
                                    {(selectedVisitor?.bookings?.length ?? 0) >
                                        0 && (
                                            <Link
                                                to="/admin/bookings"
                                                className="text-xs font-bold text-teal-700 hover:underline"
                                            >
                                                Manage in Bookings
                                            </Link>
                                        )}
                                </div>

                                {(selectedVisitor?.bookings?.length ?? 0) === 0 ? (
                                    <p className="text-xs text-stone-500 p-4 rounded-2xl bg-stone-50 border border-stone-200/70 text-center">
                                        This visitor has not booked any tour packages yet.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {selectedVisitor.bookings.map(
                                            (b, idx) => (
                                                <div
                                                    key={b?._id || idx}
                                                    className="p-3.5 rounded-xl bg-white border border-stone-200/80 flex flex-wrap items-center justify-between gap-3 text-xs"
                                                >
                                                    <div>
                                                        <span className="font-mono font-bold text-teal-800 mr-2">
                                                            {b?.bookingCode}
                                                        </span>
                                                        <span className="font-bold text-stone-900">
                                                            {b?.package?.name ||
                                                                "Tour Package"}
                                                        </span>
                                                        <p className="text-stone-400 mt-0.5">
                                                            Travel Date:{" "}
                                                            {formatDate(
                                                                b?.travelDate
                                                            )}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-2.5">
                                                        <span className="font-bold text-stone-900">
                                                            {formatINR(
                                                                b?.totalAmount
                                                            )}
                                                        </span>
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full border font-bold ${STATUS_BADGE[
                                                                b
                                                                    ?.bookingStatus
                                                            ] ||
                                                                STATUS_BADGE.Pending
                                                                }`}
                                                        >
                                                            {b?.bookingStatus ||
                                                                "Pending"}
                                                        </span>
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Visitors;