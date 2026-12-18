import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    Search, Calendar, Clock, Users, MapPin, Hourglass, ShieldCheck, ShieldAlert,
    SlidersHorizontal, Minus, Plus, X, Ticket, IndianRupee, User, Mail, Phone,
    RefreshCw, Check, FileText, Download
} from "lucide-react";
import useGetAllBookings from "../hooks/useGetAllBookings";
import { updateBookingInStore } from "../redux/bookingSlice";
import { generateBookingReceipt } from "../utils/generateBookingReceipt";
import SkeletonLoader from "../components/extra/SkeletonLoader";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80";

const BOOKING_STATUS_STYLES = {
    Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const PAYMENT_STATUS_STYLES = {
    Paid: "bg-teal-50 text-teal-700 border-teal-200",
    Pending: "bg-stone-100 text-stone-600 border-stone-200",
    Failed: "bg-rose-50 text-rose-700 border-rose-200",
    Refunded: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const INITIAL_FORM = {
    travelDate: "",
    numberOfTravelers: 1,
    bookingStatus: "Pending",
    paymentStatus: "Pending",
    paymentMethod: "Online",
    isPaymentVerified: false,
    fullName: "",
    email: "",
    phone: "",
    specialRequests: "",
    cancellationReason: "",
};

const formatInputDate = (val) => {
    const d = val ? new Date(val) : null;
    return d && !Number.isNaN(d.getTime()) ? d.toISOString().split("T")[0] : "";
};

const formatDisplayDate = (val) => {
    const d = val ? new Date(val) : null;
    return d && !Number.isNaN(d.getTime())
        ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        : "N/A";
};

const formatDisplayTime = (val) => {
    const d = val ? new Date(val) : null;
    return d && !Number.isNaN(d.getTime())
        ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
        : "N/A";
};

const getPricingBreakdown = (booking, travelersOverride) => {
    const isOverride = travelersOverride !== undefined;
    const travelers = isOverride ? Number(travelersOverride) : Number(booking.numberOfTravelers || 1);
    const lockedRate = Number(booking.pricePerPerson || 0);
    const baseRate = Number(booking.basePricePerPerson || booking.package?.price || lockedRate);

    const baseFare = isOverride ? baseRate * travelers : Number(booking.baseAmount || baseRate * travelers);
    const subTotal = isOverride ? lockedRate * travelers : Number(booking.subTotal || lockedRate * travelers);
    const pkgDisc = isOverride
        ? Math.max(0, baseFare - subTotal)
        : booking.packageDiscount !== undefined
          ? Number(booking.packageDiscount)
          : Math.max(0, baseFare - subTotal);

    const offer = booking.offer && typeof booking.offer === "object" ? booking.offer : null;
    let couponDisc = 0;

    if (offer) {
        if (subTotal >= (offer.minOrderAmount || 0)) {
            const raw =
                offer.discountType === "PERCENTAGE"
                    ? Math.round((subTotal * offer.discountValue) / 100)
                    : offer.discountValue;
            couponDisc =
                offer.discountType === "PERCENTAGE" && offer.maxDiscountAmount > 0
                    ? Math.min(raw, offer.maxDiscountAmount)
                    : raw;
            couponDisc = Math.min(couponDisc, subTotal);
        }
    } else if (booking.couponDiscount > 0) {
        couponDisc = Math.min(Number(booking.couponDiscount), subTotal);
    }

    const total = isOverride
        ? Math.max(0, subTotal - couponDisc)
        : Number(booking.totalAmount ?? Math.max(0, subTotal - couponDisc));

    return { baseRate, lockedRate, baseFare, pkgDisc, subTotal, couponDisc, total };
};

const ManageBookings = () => {
    const dispatch = useDispatch();
    const { refetch } = useGetAllBookings();
    const { bookings = [], loading } = useSelector((store) => store.booking);

    const [searchQuery, setSearchQuery] = useState("");
    const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
    const [paymentStatusFilter, setPaymentStatusFilter] = useState("All");

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [formState, setFormState] = useState(INITIAL_FORM);
    const [saving, setSaving] = useState(false);
    const [quickActionId, setQuickActionId] = useState(null);

    useEffect(() => {
        document.title = "Manage Bookings | TripNest Admin";
    }, []);

    // KPI Metrics
    const metrics = useMemo(() => {
        let pendingApproval = 0;
        let unverifiedPayments = 0;
        let verifiedRevenue = 0;

        bookings.forEach((b) => {
            if (b.bookingStatus === "Pending") pendingApproval++;
            if (!b.isPaymentVerified && b.bookingStatus !== "Cancelled") unverifiedPayments++;
            if (b.paymentStatus === "Paid" && b.bookingStatus !== "Cancelled") {
                verifiedRevenue += Number(b.totalAmount) || 0;
            }
        });

        return { total: bookings.length, pendingApproval, unverifiedPayments, verifiedRevenue };
    }, [bookings]);

    // Filtered Bookings
    const filteredBookings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return bookings.filter((item) => {
            if (bookingStatusFilter !== "All" && item.bookingStatus !== bookingStatusFilter) return false;
            if (paymentStatusFilter !== "All" && item.paymentStatus !== paymentStatusFilter) return false;
            if (!q) return true;

            return [
                item.bookingCode,
                item.contactDetails?.fullName,
                item.contactDetails?.email,
                item.contactDetails?.phone,
                item.user?.name,
                item.package?.name,
            ].some((field) => field?.toLowerCase().includes(q));
        });
    }, [bookings, bookingStatusFilter, paymentStatusFilter, searchQuery]);

    // Live Modal Billing
    const modalBilling = useMemo(() => {
        if (!selectedBooking) {
            return { baseRate: 0, lockedRate: 0, baseFare: 0, pkgDisc: 0, subTotal: 0, couponDisc: 0, total: 0 };
        }
        return getPricingBreakdown(selectedBooking, formState.numberOfTravelers);
    }, [selectedBooking, formState.numberOfTravelers]);

    const openManageModal = (booking) => {
        setSelectedBooking(booking);
        setFormState({
            travelDate: formatInputDate(booking.travelDate),
            numberOfTravelers: booking.numberOfTravelers || 1,
            bookingStatus: booking.bookingStatus || "Pending",
            paymentStatus: booking.paymentStatus || "Pending",
            paymentMethod: booking.paymentMethod || "Online",
            isPaymentVerified: Boolean(booking.isPaymentVerified),
            fullName: booking.contactDetails?.fullName || booking.user?.name || "",
            email: booking.contactDetails?.email || booking.user?.email || "",
            phone: booking.contactDetails?.phone || booking.user?.phone || "",
            specialRequests: booking.specialRequests || "",
            cancellationReason: booking.cancellationReason || "",
        });
    };

    const handleTravelerAdjust = (delta) => {
        const maxAllowed = selectedBooking?.package?.maxGroupSize || 50;
        setFormState((prev) => {
            const next = prev.numberOfTravelers + delta;
            return next >= 1 && next <= maxAllowed ? { ...prev, numberOfTravelers: next } : prev;
        });
    };

    const handlePaymentStatusSelect = (nextStatus) => {
        setFormState((prev) => ({
            ...prev,
            paymentStatus: nextStatus,
            isPaymentVerified:
                nextStatus === "Paid"
                    ? true
                    : nextStatus === "Pending" || nextStatus === "Failed"
                      ? false
                      : prev.isPaymentVerified,
        }));
    };

    const handleVerificationToggle = () => {
        setFormState((prev) => {
            const nextVerified = !prev.isPaymentVerified;
            return {
                ...prev,
                isPaymentVerified: nextVerified,
                paymentStatus:
                    nextVerified && prev.paymentStatus === "Pending"
                        ? "Paid"
                        : !nextVerified && prev.paymentStatus === "Paid"
                          ? "Pending"
                          : prev.paymentStatus,
            };
        });
    };

    const handleDownloadReceipt = (booking) => {
        const { baseRate, pkgDisc, subTotal, couponDisc, total } = getPricingBreakdown(booking);
        try {
            generateBookingReceipt({
                booking,
                selectedPackage: { ...(booking.package || {}), price: baseRate },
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
                finalPayable: total,
            });
            toast.success(`Receipt downloaded (${booking.bookingCode})`);
        } catch (error) {
            console.error("PDF download error:", error);
            toast.error("Failed to generate receipt PDF");
        }
    };

    const handleSaveChanges = async (e) => {
        e.preventDefault();
        if (!selectedBooking) return;

        try {
            setSaving(true);
            const payload = {
                travelDate: formState.travelDate,
                numberOfTravelers: Number(formState.numberOfTravelers),
                bookingStatus: formState.bookingStatus,
                paymentStatus: formState.paymentStatus,
                paymentMethod: formState.paymentMethod,
                isPaymentVerified: formState.isPaymentVerified,
                contactDetails: {
                    fullName: formState.fullName.trim(),
                    email: formState.email.trim(),
                    phone: formState.phone.trim(),
                },
                specialRequests: formState.specialRequests.trim(),
                cancellationReason:
                    formState.bookingStatus === "Cancelled" ? formState.cancellationReason.trim() : "",
            };

            const res = await axios.patch(
                `${import.meta.env.VITE_BOOKING_ENDPOINT}/admin/${selectedBooking._id}`,
                payload,
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res.data.success) {
                dispatch(updateBookingInStore(res.data.booking));
                toast.success(res.data.message || "Booking updated successfully");
                setSelectedBooking(null);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update booking");
        } finally {
            setSaving(false);
        }
    };

    const handleQuickVerifyAndConfirm = async (booking) => {
        try {
            setQuickActionId(booking._id);
            const res = await axios.patch(
                `${import.meta.env.VITE_BOOKING_ENDPOINT}/admin/${booking._id}`,
                { isPaymentVerified: true, paymentStatus: "Paid", bookingStatus: "Confirmed" },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res.data.success) {
                dispatch(updateBookingInStore(res.data.booking));
                toast.success(`Payment verified & ${booking.bookingCode} confirmed`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Quick update failed");
        } finally {
            setQuickActionId(null);
        }
    };

    const maxGroupSize = selectedBooking?.package?.maxGroupSize || 50;

    const kpiCards = [
        { label: "Total Bookings", value: metrics.total, Icon: Ticket, accent: "bg-teal-50 text-teal-700" },
        { label: "Pending Booking Approval", value: metrics.pendingApproval, Icon: Hourglass, accent: "bg-amber-50 text-amber-600" },
        { label: "Unverified Payments", value: metrics.unverifiedPayments, Icon: ShieldAlert, accent: "bg-rose-50 text-rose-600" },
        { label: "Paid Revenue", value: `₹${metrics.verifiedRevenue.toLocaleString("en-IN")}`, Icon: IndianRupee, accent: "bg-emerald-50 text-emerald-700", valueCls: "text-teal-800" },
    ];

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* TOP HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Admin Operations
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                            Manage Bookings
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Verify customer payments, modify travel dates, adjust group size, and update reservation statuses.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refetch}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer self-start sm:self-auto"
                    >
                        <RefreshCw size={15} className={loading ? "animate-spin text-teal-700" : ""} />
                        <span>Refresh</span>
                    </button>
                </div>
            </section>

            <div className="w-full px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
                {/* KPI SUMMARY CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {kpiCards.map(({ label, value, Icon, accent, valueCls = "text-stone-900" }) => (
                        <div key={label} className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-stone-500">{label}</p>
                                <p className={`text-2xl font-bold mt-0.5 ${valueCls}`}>
                                    {loading ? <SkeletonLoader variant="line" width={54} height={26} /> : value}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* FILTER & SEARCH BAR */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                    <div className="relative w-full xl:w-80">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search code, customer, email, or tour..."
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
                        {[
                            {
                                label: "Booking:",
                                value: bookingStatusFilter,
                                onChange: setBookingStatusFilter,
                                options: [
                                    ["All", "All Statuses"],
                                    ["Pending", "Pending"],
                                    ["Confirmed", "Confirmed"],
                                    ["Cancelled", "Cancelled"],
                                ],
                            },
                            {
                                label: "Payment:",
                                value: paymentStatusFilter,
                                onChange: setPaymentStatusFilter,
                                options: [
                                    ["All", "All Payments"],
                                    ["Pending", "Pending"],
                                    ["Paid", "Paid"],
                                    ["Failed", "Failed"],
                                    ["Refunded", "Refunded"],
                                ],
                            },
                        ].map(({ label, value, onChange, options }) => (
                            <div key={label} className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
                                <span>{label}</span>
                                <select
                                    value={value}
                                    onChange={(e) => onChange(e.target.value)}
                                    className="h-9 px-3 rounded-xl border border-stone-200 bg-[#FAF8F5] text-stone-800 text-xs font-semibold outline-none focus:border-teal-600 cursor-pointer"
                                >
                                    {options.map(([val, text]) => (
                                        <option key={val} value={val}>{text}</option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>
                </div>

                {/* BOOKINGS TABLE */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F6F3EE] border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                    <th className="py-3.5 px-4">Booking &amp; Tour</th>
                                    <th className="py-3.5 px-4">Traveler Contact</th>
                                    <th className="py-3.5 px-4">Date &amp; Group</th>
                                    <th className="py-3.5 px-4">Booked On</th>
                                    <th className="py-3.5 px-4">Amount &amp; Payment</th>
                                    <th className="py-3.5 px-4">Verification</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-100 text-sm">
                                {loading &&
                                    [1, 2, 3, 4].map((n) => (
                                        <tr key={n}>
                                            <td colSpan={8} className="p-4">
                                                <SkeletonLoader variant="line" height={48} borderRadius={12} />
                                            </td>
                                        </tr>
                                    ))}

                                {!loading && filteredBookings.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-stone-500 text-sm">
                                            No bookings match the current filters.
                                        </td>
                                    </tr>
                                )}

                                {!loading &&
                                    filteredBookings.map((booking) => {
                                        const pkg = booking.package;
                                        const isQuickLoading = quickActionId === booking._id;
                                        const { baseFare, pkgDisc, couponDisc } = getPricingBreakdown(booking);

                                        return (
                                            <tr key={booking._id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                                                {/* Booking & Tour */}
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3 min-w-52">
                                                        <img
                                                            src={pkg?.images?.[0] || FALLBACK_IMAGE}
                                                            alt={pkg?.name || "Tour"}
                                                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200/70"
                                                        />
                                                        <div className="min-w-0">
                                                            <span className="inline-block px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 font-mono text-[11px] font-bold">
                                                                {booking.bookingCode}
                                                            </span>
                                                            <p className="font-bold text-stone-900 truncate mt-0.5">
                                                                {pkg?.name || "Deleted Package"}
                                                            </p>
                                                            {pkg?.location && (
                                                                <p className="text-xs text-stone-400 flex items-center gap-1 capitalize truncate">
                                                                    <MapPin size={11} />
                                                                    {pkg.location}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Traveler Contact */}
                                                <td className="py-4 px-4">
                                                    <div className="min-w-40">
                                                        <p className="font-semibold text-stone-800">
                                                            {booking.contactDetails?.fullName || booking.user?.name}
                                                        </p>
                                                        <p className="text-xs text-stone-500">
                                                            {booking.contactDetails?.email || booking.user?.email}
                                                        </p>
                                                        <p className="text-xs text-stone-400">
                                                            {booking.contactDetails?.phone || booking.user?.phone}
                                                        </p>
                                                    </div>
                                                </td>

                                                {/* Travel Date & Travelers */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <p className="font-semibold text-stone-800 flex items-center gap-1.5 text-xs">
                                                        <Calendar size={13} className="text-teal-700" />
                                                        {formatDisplayDate(booking.travelDate)}
                                                    </p>
                                                    <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-1">
                                                        <Users size={13} className="text-teal-700" />
                                                        {booking.numberOfTravelers}{" "}
                                                        {booking.numberOfTravelers === 1 ? "Traveler" : "Travelers"}
                                                    </p>
                                                </td>

                                                {/* Booked On (Date & Time) */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <p className="font-semibold text-stone-800 text-xs">
                                                        {formatDisplayDate(booking.createdAt)}
                                                    </p>
                                                    <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-1 uppercase">
                                                        <Clock size={13} className="text-teal-700" />
                                                        {formatDisplayTime(booking.createdAt)}
                                                    </p>
                                                </td>

                                                {/* Amount & Payment */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <div className="flex items-baseline gap-1.5">
                                                        <p className="font-bold text-teal-800">
                                                            ₹{Number(booking.totalAmount).toLocaleString("en-IN")}
                                                        </p>
                                                        {baseFare > Number(booking.totalAmount) && (
                                                            <span className="text-[11px] text-stone-400 line-through">
                                                                ₹{baseFare.toLocaleString("en-IN")}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {pkgDisc > 0 && (
                                                        <p className="text-[11px] text-stone-500">
                                                            Pkg Off: -₹{pkgDisc.toLocaleString("en-IN")}
                                                        </p>
                                                    )}
                                                    {booking.couponCode && couponDisc > 0 && (
                                                        <p className="text-[11px] font-semibold text-emerald-700">
                                                            {booking.couponCode}: -₹{couponDisc.toLocaleString("en-IN")}
                                                        </p>
                                                    )}
                                                    <div className="flex items-center gap-1.5 mt-1">
                                                        <span className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${PAYMENT_STATUS_STYLES[booking.paymentStatus] || PAYMENT_STATUS_STYLES.Pending}`}>
                                                            {booking.paymentStatus}
                                                        </span>
                                                        <span className="text-[11px] text-stone-400">
                                                            ({booking.paymentMethod})
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Verification */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    {booking.isPaymentVerified ? (
                                                        <div>
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                                                <ShieldCheck size={13} />
                                                                Verified
                                                            </span>
                                                            {booking.verifiedBy?.name && (
                                                                <p className="text-[10px] text-stone-400 mt-0.5">
                                                                    by {booking.verifiedBy.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
                                                            <ShieldAlert size={13} />
                                                            Unverified
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Status */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-bold ${BOOKING_STATUS_STYLES[booking.bookingStatus] || BOOKING_STATUS_STYLES.Pending}`}>
                                                        {booking.bookingStatus}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="py-4 px-4 whitespace-nowrap text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        {!booking.isPaymentVerified && booking.bookingStatus !== "Cancelled" && (
                                                            <button
                                                                type="button"
                                                                disabled={isQuickLoading}
                                                                onClick={() => handleQuickVerifyAndConfirm(booking)}
                                                                title="Verify Payment & Confirm Booking"
                                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                                                            >
                                                                <Check size={13} />
                                                                <span>{isQuickLoading ? "..." : "Verify"}</span>
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDownloadReceipt(booking)}
                                                            title="Download PDF Receipt"
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 text-stone-700 text-xs font-semibold transition cursor-pointer"
                                                        >
                                                            <Download size={13} className="text-teal-700" />
                                                            <span>Receipt</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => openManageModal(booking)}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                                                        >
                                                            <SlidersHorizontal size={13} />
                                                            <span>Manage</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ADMIN MANAGE / EDIT BOOKING MODAL */}
            {selectedBooking && (
                <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full shadow-2xl overflow-hidden my-auto">
                        {/* Modal Header */}
                        <div className="px-6 py-5 bg-[#F6F3EE] border-b border-stone-200/80 flex items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-md bg-teal-700 text-white font-mono text-xs font-bold">
                                        {selectedBooking.bookingCode}
                                    </span>
                                    <span className="text-xs font-semibold text-stone-500">
                                        {selectedBooking.package?.name}
                                    </span>
                                </div>
                                <h2 className="text-xl font-bold text-stone-900 mt-1">
                                    Modify Reservation &amp; Payment
                                </h2>
                            </div>

                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setSelectedBooking(null)}
                                className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-white transition cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveChanges} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                            {/* 1. Payment Verification & Status */}
                            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                            Payment Verification
                                        </p>
                                        <p className="text-xs text-stone-500 mt-0.5">
                                            Confirm receipt of ₹{Number(modalBilling.total).toLocaleString("en-IN")} from customer
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleVerificationToggle}
                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                            formState.isPaymentVerified
                                                ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                                                : "bg-white border-stone-300 text-stone-700 hover:border-teal-600"
                                        }`}
                                    >
                                        {formState.isPaymentVerified ? <ShieldCheck size={15} /> : <ShieldAlert size={15} />}
                                        <span>{formState.isPaymentVerified ? "Payment Verified" : "Mark as Verified"}</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-200/70">
                                    <div>
                                        <label className="block text-xs font-semibold text-stone-600 mb-1.5">Payment Status</label>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            {["Pending", "Paid", "Failed", "Refunded"].map((status) => (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    onClick={() => handlePaymentStatusSelect(status)}
                                                    className={`py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                                        formState.paymentStatus === status
                                                            ? "bg-teal-700 text-white border-teal-700"
                                                            : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                                                    }`}
                                                >
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-stone-600 mb-1.5">Booking Status</label>
                                        <div className="grid grid-cols-3 gap-1.5">
                                            {["Pending", "Confirmed", "Cancelled"].map((status) => (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    onClick={() => setFormState((prev) => ({ ...prev, bookingStatus: status }))}
                                                    className={`py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                                        formState.bookingStatus === status
                                                            ? status === "Cancelled"
                                                                ? "bg-rose-600 text-white border-rose-600"
                                                                : "bg-teal-700 text-white border-teal-700"
                                                            : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                                                    }`}
                                                >
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-stone-200/70">
                                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Payment Method</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {["Online", "Pay Later"].map((method) => (
                                            <button
                                                key={method}
                                                type="button"
                                                onClick={() => setFormState((prev) => ({ ...prev, paymentMethod: method }))}
                                                className={`py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                                    formState.paymentMethod === method
                                                        ? "bg-teal-700 text-white border-teal-700"
                                                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                                                }`}
                                            >
                                                {method}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* 2. Travel Date & Travelers */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                                        Travel Date
                                    </label>
                                    <div className="relative">
                                        <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                                        <input
                                            type="date"
                                            required
                                            value={formState.travelDate}
                                            onChange={(e) => setFormState((prev) => ({ ...prev, travelDate: e.target.value }))}
                                            className="w-full h-11 pl-10 pr-3 rounded-xl border border-stone-200 bg-stone-50/70 text-sm text-stone-800 outline-none focus:border-teal-600 focus:bg-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                                        Travelers (Max {maxGroupSize})
                                    </label>
                                    <div className="h-11 px-3 rounded-xl border border-stone-200 bg-stone-50/70 flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => handleTravelerAdjust(-1)}
                                            disabled={formState.numberOfTravelers <= 1}
                                            className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-600 disabled:opacity-40 cursor-pointer"
                                        >
                                            <Minus size={14} />
                                        </button>

                                        <span className="text-sm font-bold text-stone-900">
                                            {formState.numberOfTravelers} {formState.numberOfTravelers === 1 ? "Person" : "People"}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handleTravelerAdjust(1)}
                                            disabled={formState.numberOfTravelers >= maxGroupSize}
                                            className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-600 disabled:opacity-40 cursor-pointer"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Live Recalculated Total Breakdown */}
                            <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/70 space-y-1.5 text-xs">
                                <div className="flex items-center justify-between text-teal-900/80">
                                    <span>
                                        Base Fare (₹{modalBilling.baseRate.toLocaleString("en-IN")} × {formState.numberOfTravelers})
                                    </span>
                                    <span className="font-semibold">₹{modalBilling.baseFare.toLocaleString("en-IN")}</span>
                                </div>

                                {modalBilling.pkgDisc > 0 && (
                                    <div className="flex items-center justify-between text-teal-700 font-semibold">
                                        <span>Package Discount</span>
                                        <span>-₹{modalBilling.pkgDisc.toLocaleString("en-IN")}</span>
                                    </div>
                                )}

                                {modalBilling.couponDisc > 0 && (
                                    <div className="flex items-center justify-between text-emerald-700 font-semibold">
                                        <span>Coupon ({selectedBooking.couponCode})</span>
                                        <span>-₹{modalBilling.couponDisc.toLocaleString("en-IN")}</span>
                                    </div>
                                )}

                                <div className="pt-1.5 border-t border-teal-200/80 flex items-center justify-between text-sm">
                                    <span className="font-bold text-teal-950">Recalculated Payable</span>
                                    <span className="text-lg font-bold text-teal-800">
                                        ₹{modalBilling.total.toLocaleString("en-IN")}
                                    </span>
                                </div>
                            </div>

                            {/* 3. Lead Contact Details */}
                            <div className="space-y-3">
                                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Lead Traveler Details</p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {[
                                        { key: "fullName", type: "text", placeholder: "Full Name", Icon: User },
                                        { key: "email", type: "email", placeholder: "Email", Icon: Mail },
                                        { key: "phone", type: "tel", placeholder: "Phone", Icon: Phone },
                                    ].map(({ key, type, placeholder, Icon }) => (
                                        <div key={key} className="relative">
                                            <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                            <input
                                                type={type}
                                                required
                                                placeholder={placeholder}
                                                value={formState[key]}
                                                onChange={(e) => setFormState((prev) => ({ ...prev, [key]: e.target.value }))}
                                                className="w-full h-10 pl-9 pr-3 rounded-xl border border-stone-200 bg-stone-50/70 text-xs sm:text-sm outline-none focus:border-teal-600 focus:bg-white"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Special Requests */}
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5 flex items-center gap-1.5">
                                    <FileText size={13} className="text-teal-700" />
                                    Special Requests
                                </label>
                                <textarea
                                    rows={2}
                                    maxLength={500}
                                    value={formState.specialRequests}
                                    onChange={(e) => setFormState((prev) => ({ ...prev, specialRequests: e.target.value }))}
                                    placeholder="Pickup instructions, dietary preferences, or room notes..."
                                    className="w-full p-3 rounded-xl border border-stone-200 bg-stone-50/70 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-teal-600 focus:bg-white resize-none"
                                />
                            </div>

                            {/* Cancellation Reason */}
                            {formState.bookingStatus === "Cancelled" && (
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-rose-600 mb-1.5">
                                        Cancellation Reason
                                    </label>
                                    <input
                                        type="text"
                                        value={formState.cancellationReason}
                                        onChange={(e) => setFormState((prev) => ({ ...prev, cancellationReason: e.target.value }))}
                                        placeholder="Reason for cancellation..."
                                        className="w-full h-10 px-3.5 rounded-xl border border-rose-200 bg-rose-50/40 text-sm outline-none focus:border-rose-500"
                                    />
                                </div>
                            )}

                            {/* Footer Buttons */}
                            <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setSelectedBooking(null)}
                                    className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 disabled:opacity-60 cursor-pointer"
                                >
                                    {saving ? "Saving Changes..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageBookings;