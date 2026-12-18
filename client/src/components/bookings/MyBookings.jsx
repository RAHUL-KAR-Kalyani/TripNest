import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
    Calendar, Users, MapPin, Clock, CreditCard, Wallet, Search, Compass,
    ArrowRight, CheckCircle2, Hourglass, XCircle, Ticket, Phone, Mail, User,
    AlertTriangle, X, Download
} from "lucide-react";
import { generateBookingReceipt } from "../../utils/generateBookingReceipt";
import SkeletonLoader from "../extra/SkeletonLoader";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80";

const STATUS_STYLES = {
    Confirmed: { badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80", dot: "bg-emerald-500" },
    Pending: { badge: "bg-amber-50 text-amber-700 border-amber-200/80", dot: "bg-amber-500" },
    Cancelled: { badge: "bg-rose-50 text-rose-700 border-rose-200/80", dot: "bg-rose-500" },
};

const PAYMENT_STYLES = {
    Paid: "bg-teal-50 text-teal-700 border-teal-200/80",
    Pending: "bg-stone-100 text-stone-600 border-stone-200/80",
    Refunded: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    Failed: "bg-rose-50 text-rose-700 border-rose-200/80",
};

const formatDate = (dateStr) =>
    dateStr
        ? new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        : "N/A";

const getPricingBreakdown = (booking) => {
    const pkg = booking.package;
    const travelers = Number(booking.numberOfTravelers || 1);
    const lockedRate = Number(booking.pricePerPerson || 0);
    const baseRate = Number(booking.basePricePerPerson || pkg?.price || lockedRate);
    const baseFare = Number(booking.baseAmount || baseRate * travelers);
    const subTotal = Number(booking.subTotal || lockedRate * travelers);
    const pkgDisc =
        booking.packageDiscount !== undefined
            ? Number(booking.packageDiscount)
            : Math.max(0, baseFare - subTotal);
    const couponDisc = Number(booking.couponDiscount || 0);

    return { baseRate, baseFare, pkgDisc, subTotal, couponDisc };
};

const MyBookings = () => {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancellationReason, setCancellationReason] = useState("");
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        document.title = "My Bookings | TripNest";
    }, []);

    useEffect(() => {
        const fetchMyBookings = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${import.meta.env.VITE_BOOKING_ENDPOINT}/my-bookings`, {
                    withCredentials: true,
                });
                if (res.data.success) setBookings(res.data.bookings || []);
            } catch (error) {
                toast.error(error.response?.data?.message || "Failed to load your bookings");
            } finally {
                setLoading(false);
            }
        };
        fetchMyBookings();
    }, []);

    const stats = useMemo(() => {
        let confirmed = 0;
        let pending = 0;
        let cancelled = 0;
        bookings.forEach((b) => {
            if (b.bookingStatus === "Confirmed") confirmed++;
            else if (b.bookingStatus === "Pending") pending++;
            else if (b.bookingStatus === "Cancelled") cancelled++;
        });
        return { total: bookings.length, confirmed, pending, cancelled };
    }, [bookings]);

    const filteredBookings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return bookings.filter((item) => {
            if (statusFilter !== "All" && item.bookingStatus !== statusFilter) return false;
            if (!q) return true;
            return [item.bookingCode, item.package?.name, item.package?.location].some((f) =>
                f?.toLowerCase().includes(q)
            );
        });
    }, [bookings, statusFilter, searchQuery]);

    const openCancelModal = (booking) => {
        setCancelTarget(booking);
        setCancellationReason("");
    };

    const closeCancelModal = () => {
        if (cancelling) return;
        setCancelTarget(null);
        setCancellationReason("");
    };

    const handleDownloadReceipt = (booking) => {
        const { baseRate, pkgDisc, subTotal, couponDisc } = getPricingBreakdown(booking);
        try {
            generateBookingReceipt({
                booking,
                selectedPackage: {
                    ...(booking.package || {}),
                    price: baseRate,
                },
                travelDate: booking.travelDate,
                numberOfTravelers: booking.numberOfTravelers,
                contactDetails: booking.contactDetails || {},
                specialRequests: booking.specialRequests || "",
                paymentMethod: booking.paymentMethod || "Online",
                pricePerPerson: booking.pricePerPerson,
                totalAmount: subTotal,
                totalSavings: pkgDisc,
                appliedOffer: booking.couponCode ? { code: booking.couponCode } : null,
                couponDiscount: couponDisc,
                finalPayable: booking.totalAmount,
            });
            toast.success(`Receipt downloaded (${booking.bookingCode})`);
        } catch (error) {
            console.error("PDF download error:", error);
            toast.error("Failed to generate receipt PDF");
        }
    };

    const handleConfirmCancel = async (e) => {
        e.preventDefault();
        if (!cancelTarget) return;

        try {
            setCancelling(true);
            const res = await axios.patch(
                `${import.meta.env.VITE_BOOKING_ENDPOINT}/cancel-booking/${cancelTarget._id}`,
                { cancellationReason: cancellationReason.trim() },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res.data.success) {
                setBookings((prev) =>
                    prev.map((b) =>
                        b._id === cancelTarget._id
                            ? {
                                ...b,
                                bookingStatus: "Cancelled",
                                cancellationReason: cancellationReason.trim(),
                                paymentStatus: b.paymentStatus === "Paid" ? "Refunded" : b.paymentStatus,
                            }
                            : b
                    )
                );
                toast.success(res.data.message || "Booking cancelled");
                setCancelTarget(null);
                setCancellationReason("");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Could not cancel booking");
        } finally {
            setCancelling(false);
        }
    };

    const kpiCards = [
        { label: "Total Trips", value: stats.total, Icon: Ticket, accent: "bg-teal-50 text-teal-700" },
        { label: "Confirmed", value: stats.confirmed, Icon: CheckCircle2, accent: "bg-emerald-50 text-emerald-700" },
        { label: "Pending", value: stats.pending, Icon: Hourglass, accent: "bg-amber-50 text-amber-600" },
        { label: "Cancelled", value: stats.cancelled, Icon: XCircle, accent: "bg-rose-50 text-rose-600" },
    ];

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER BANNER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-10">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Traveler Dashboard
                        </p>
                        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight mt-1.5">
                            My Bookings
                        </h1>
                        <p className="text-sm sm:text-base text-stone-500 mt-2 max-w-xl">
                            Track your upcoming escapes, check reservation codes, and manage your tour bookings in one place.
                        </p>
                    </div>

                    <Link
                        to="/packages"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition self-start lg:self-auto"
                    >
                        <span>Explore More Packages</span>
                        <ArrowRight size={16} />
                    </Link>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
                {/* KPI STATS ROW */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {kpiCards.map(({ label, value, Icon, accent }) => (
                        <div key={label} className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3.5">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                                <Icon size={18} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-stone-500">{label}</p>
                                <p className="text-2xl font-bold text-stone-900 mt-0.5">
                                    {loading ? <SkeletonLoader variant="line" width={32} height={24} /> : value}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* FILTER TABS + SEARCH */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-stone-200/60 border border-stone-200/80 overflow-x-auto">
                        {["All", "Confirmed", "Pending", "Cancelled"].map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusFilter(tab)}
                                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0 ${statusFilter === tab
                                        ? "bg-white text-teal-800 shadow-xs ring-1 ring-teal-700/10"
                                        : "text-stone-600 hover:text-stone-900"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="w-full md:w-80 relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by code (TN-...) or tour..."
                            className="w-full h-11 pl-10 pr-9 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                </div>

                {/* LOADING SKELETON */}
                {loading && <SkeletonLoader variant="booking" count={3} />}

                {/* EMPTY STATE */}
                {!loading && filteredBookings.length === 0 && (
                    <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center max-w-lg mx-auto my-8 shadow-xs">
                        <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                            <Compass size={28} />
                        </div>
                        <h2 className="text-xl font-bold text-stone-900">
                            {bookings.length === 0 ? "No trips booked yet" : "No matching bookings"}
                        </h2>
                        <p className="text-sm text-stone-500 mt-2">
                            {bookings.length === 0
                                ? "Your itinerary list is empty. Browse our curated packages and plan your next escape!"
                                : "Try clearing your search filter or switching to the All tab."}
                        </p>
                        {bookings.length === 0 ? (
                            <Link
                                to="/packages"
                                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                            >
                                <span>Browse Tour Packages</span>
                                <ArrowRight size={16} />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={() => {
                                    setStatusFilter("All");
                                    setSearchQuery("");
                                }}
                                className="mt-6 px-5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-sm font-semibold transition cursor-pointer"
                            >
                                Reset Filters
                            </button>
                        )}
                    </div>
                )}

                {/* BOOKINGS LIST */}
                {!loading && filteredBookings.length > 0 && (
                    <div className="space-y-5">
                        {filteredBookings.map((booking) => {
                            const pkg = booking.package;
                            const coverImage = pkg?.images?.[0] || FALLBACK_IMAGE;
                            const statusStyle = STATUS_STYLES[booking.bookingStatus] || STATUS_STYLES.Pending;
                            const paymentStyle = PAYMENT_STYLES[booking.paymentStatus] || PAYMENT_STYLES.Pending;
                            const isPastTrip = booking.travelDate && new Date(booking.travelDate) < new Date();
                            const canCancel = booking.bookingStatus !== "Cancelled" && !isPastTrip;
                            const { baseRate, baseFare, pkgDisc, couponDisc } = getPricingBreakdown(booking);

                            return (
                                <div key={booking._id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden">
                                    <div className="grid grid-cols-1 lg:grid-cols-12">
                                        {/* Package Thumbnail */}
                                        <div
                                            onClick={() => pkg?._id && navigate(`/package/${pkg._id}`)}
                                            className={`lg:col-span-3 relative h-48 lg:h-auto min-h-48 bg-stone-100 overflow-hidden ${pkg?._id ? "cursor-pointer group" : ""}`}
                                        >
                                            <img src={coverImage} alt={pkg?.name || "Booked Tour"} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                            <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent" />
                                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-md text-amber-300 text-xs font-mono font-bold tracking-wide">
                                                {booking.bookingCode}
                                            </span>
                                        </div>

                                        {/* Booking Details */}
                                        <div className="lg:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-5">
                                            {/* Top Row */}
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-1">
                                                        {pkg?.location && (
                                                            <span className="inline-flex items-center gap-1 capitalize font-medium text-teal-700">
                                                                <MapPin size={13} />
                                                                {pkg.location}
                                                            </span>
                                                        )}
                                                        <span>•</span>
                                                        <span>Booked on {formatDate(booking.createdAt)}</span>
                                                    </div>

                                                    {pkg?._id ? (
                                                        <Link to={`/package/${pkg._id}`} className="text-lg sm:text-xl font-bold text-stone-900 hover:text-teal-700 transition">
                                                            {pkg.name}
                                                        </Link>
                                                    ) : (
                                                        <h2 className="text-lg sm:text-xl font-bold text-stone-900">
                                                            Tour Package (Archived)
                                                        </h2>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${statusStyle.badge}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                                                        {booking.bookingStatus}
                                                    </span>

                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-semibold ${paymentStyle}`}>
                                                        {booking.paymentMethod === "Pay Later" ? <Wallet size={12} /> : <CreditCard size={12} />}
                                                        {booking.paymentMethod} · {booking.paymentStatus}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Trip Meta Grid */}
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/70 text-xs sm:text-sm">
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">Departure Date</p>
                                                    <p className="font-bold text-stone-800 mt-0.5 flex items-center gap-1.5">
                                                        <Calendar size={14} className="text-teal-700 shrink-0" />
                                                        {formatDate(booking.travelDate)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">Duration</p>
                                                    <p className="font-bold text-stone-800 mt-0.5 flex items-center gap-1.5">
                                                        <Clock size={14} className="text-teal-700 shrink-0" />
                                                        {pkg?.duration ? `${pkg.duration.days}D / ${pkg.duration.nights}N` : "Custom"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">Travelers</p>
                                                    <p className="font-bold text-stone-800 mt-0.5 flex items-center gap-1.5">
                                                        <Users size={14} className="text-teal-700 shrink-0" />
                                                        {booking.numberOfTravelers} {booking.numberOfTravelers === 1 ? "Person" : "People"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">Total Payable</p>
                                                    <div className="flex items-baseline gap-1.5 mt-0.5">
                                                        <p className="font-bold text-teal-800 text-base">
                                                            ₹{Number(booking.totalAmount).toLocaleString("en-IN")}
                                                        </p>
                                                        {baseFare > Number(booking.totalAmount) && (
                                                            <span className="text-xs text-stone-400 line-through">
                                                                ₹{baseFare.toLocaleString("en-IN")}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Lead Contact */}
                                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone-500">
                                                {booking.contactDetails?.fullName && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <User size={13} className="text-teal-700" />
                                                        {booking.contactDetails.fullName}
                                                    </span>
                                                )}
                                                {booking.contactDetails?.email && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Mail size={13} className="text-teal-700" />
                                                        {booking.contactDetails.email}
                                                    </span>
                                                )}
                                                {booking.contactDetails?.phone && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Phone size={13} className="text-teal-700" />
                                                        {booking.contactDetails.phone}
                                                    </span>
                                                )}
                                            </div>

                                            {booking.specialRequests && (
                                                <p className="text-xs text-stone-600 bg-[#F6F3EE] px-3.5 py-2 rounded-xl border border-stone-200/70">
                                                    <span className="font-semibold text-stone-800">Note:</span> {booking.specialRequests}
                                                </p>
                                            )}

                                            {booking.bookingStatus === "Cancelled" && booking.cancellationReason && (
                                                <p className="text-xs text-rose-700 bg-rose-50 px-3.5 py-2 rounded-xl border border-rose-200/70">
                                                    <span className="font-semibold">Cancellation Reason:</span> {booking.cancellationReason}
                                                </p>
                                            )}

                                            {/* Footer Actions */}
                                            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                                                    <span>
                                                        Base: ₹{baseFare.toLocaleString("en-IN")} (₹{baseRate.toLocaleString("en-IN")} × {booking.numberOfTravelers})
                                                    </span>
                                                    {pkgDisc > 0 && (
                                                        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/80 font-semibold">
                                                            Package Off: -₹{pkgDisc.toLocaleString("en-IN")}
                                                        </span>
                                                    )}
                                                    {booking.couponCode && couponDisc > 0 && (
                                                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold">
                                                            {booking.couponCode}: -₹{couponDisc.toLocaleString("en-IN")}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDownloadReceipt(booking)}
                                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 text-stone-700 text-xs font-semibold transition cursor-pointer"
                                                    >
                                                        <Download size={13} className="text-teal-700" />
                                                        <span>Receipt</span>
                                                    </button>

                                                    {canCancel && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openCancelModal(booking)}
                                                            className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition cursor-pointer"
                                                        >
                                                            Cancel Booking
                                                        </button>
                                                    )}

                                                    {pkg?._id && (
                                                        <Link
                                                            to={`/package/${pkg._id}`}
                                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition"
                                                        >
                                                            <span>View Package</span>
                                                            <ArrowRight size={13} />
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* CANCEL CONFIRMATION MODAL */}
            {cancelTarget && (
                <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                                    <AlertTriangle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-stone-900">Cancel Reservation</h3>
                                    <p className="text-xs text-stone-500">Ref: {cancelTarget.bookingCode}</p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeCancelModal}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-sm text-stone-600 leading-relaxed">
                            Are you sure you want to cancel your booking for{" "}
                            <span className="font-semibold text-stone-900">{cancelTarget.package?.name || "this package"}</span>?
                        </p>

                        <form onSubmit={handleConfirmCancel} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                                    Reason for Cancellation (Optional)
                                </label>
                                <textarea
                                    rows={3}
                                    value={cancellationReason}
                                    onChange={(e) => setCancellationReason(e.target.value)}
                                    placeholder="Change of plans, rescheduling dates..."
                                    className="w-full p-3 rounded-xl border border-stone-200 bg-stone-50/70 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-teal-600 focus:bg-white resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={closeCancelModal}
                                    disabled={cancelling}
                                    className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold transition cursor-pointer"
                                >
                                    Keep Booking
                                </button>
                                <button
                                    type="submit"
                                    disabled={cancelling}
                                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition disabled:opacity-60 cursor-pointer"
                                >
                                    {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyBookings;