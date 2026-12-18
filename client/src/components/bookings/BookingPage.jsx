import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    ArrowLeft, MapPin, Clock, Users, Calendar, User, Mail, Phone,
    CreditCard, Wallet, ShieldCheck, Minus, Plus, Compass, CheckCircle2,
    FileText, Ticket, Tag, X, Info
} from "lucide-react";
import useGetPackageById from "../../hooks/useGetPackageById";
import { generateBookingReceipt } from "../../utils/generateBookingReceipt";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80";

const INPUT_CLS =
    "w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";

const SECTION_HEADING_CLS =
    "text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2";

const PAYMENT_OPTIONS = [
    { value: "Online", title: "Pay Online", desc: "Reserve now and complete online payment", Icon: CreditCard },
    { value: "Pay Later", title: "Pay Later", desc: "Lock your spot now & pay before departure", Icon: Wallet },
];

const formatINR = (amount) => Number(amount || 0).toLocaleString("en-IN");

const getTomorrowDateString = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
};

const calculatePricing = (pkg, travelers, appliedOffer) => {
    const basePrice = Number(pkg?.price || 0);
    const hasDiscount =
        pkg?.discountedPrice !== null &&
        pkg?.discountedPrice !== undefined &&
        pkg.discountedPrice < basePrice;

    const pricePerPerson = hasDiscount ? pkg.discountedPrice : basePrice;
    const netAmount = basePrice * travelers;
    const totalAmount = pricePerPerson * travelers;
    const totalSavings = hasDiscount ? (basePrice - pkg.discountedPrice) * travelers : 0;

    const isCouponStillEligible = Boolean(
        appliedOffer && totalAmount >= (appliedOffer.minOrderAmount || 0)
    );

    let couponDiscount = 0;
    if (isCouponStillEligible) {
        const raw =
            appliedOffer.discountType === "PERCENTAGE"
                ? Math.round((totalAmount * appliedOffer.discountValue) / 100)
                : appliedOffer.discountValue;

        const capped =
            appliedOffer.discountType === "PERCENTAGE" && appliedOffer.maxDiscountAmount > 0
                ? Math.min(raw, appliedOffer.maxDiscountAmount)
                : raw;

        couponDiscount = Math.min(capped, totalAmount);
    }

    return {
        basePrice,
        pricePerPerson,
        netAmount,
        totalAmount,
        totalSavings,
        couponDiscount,
        isCouponStillEligible,
        finalPayable: Math.max(0, totalAmount - couponDiscount),
    };
};

/* -------------------------------------------------------------------------- */
/*                               MAIN COMPONENT                               */
/* -------------------------------------------------------------------------- */

const BookingPage = () => {
    const { packageId, id } = useParams();
    const navigate = useNavigate();
    useGetPackageById(packageId || id);

    const { selectedPackage, loading } = useSelector((store) => store.package);
    const { user } = useSelector((store) => store.auth);

    const [form, setForm] = useState({
        travelDate: getTomorrowDateString(),
        numberOfTravelers: 1,
        fullName: "",
        email: "",
        phone: "",
        specialRequests: "",
        paymentMethod: "Online",
    });
    const [submitting, setSubmitting] = useState(false);

    // Coupon & Offers State
    const [availableOffers, setAvailableOffers] = useState([]);
    const [couponInput, setCouponInput] = useState("");
    const [appliedOffer, setAppliedOffer] = useState(null);
    const [inspectedOffer, setInspectedOffer] = useState(null);
    const [applyingCoupon, setApplyingCoupon] = useState(false);

    const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const fetchAvailableOffers = useCallback(async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_OFFER_ENDPOINT}/available`, {
                withCredentials: true,
            });
            if (res?.data?.success) setAvailableOffers(res.data.offers || []);
        } catch {
            // Non-blocking: manual coupon entry still works
        }
    }, []);

    useEffect(() => {
        document.title = selectedPackage?.name
            ? `Book ${selectedPackage.name} | TripNest`
            : "Complete Your Booking | TripNest";
    }, [selectedPackage?.name]);

    useEffect(() => {
        if (!user) return;
        setForm((prev) => ({
            ...prev,
            fullName: prev.fullName || user.name || "",
            email: prev.email || user.email || "",
            phone: prev.phone || user.phone || "",
        }));
    }, [user]);

    useEffect(() => {
        fetchAvailableOffers();
    }, [fetchAvailableOffers]);

    const pricing = useMemo(
        () => calculatePricing(selectedPackage, form.numberOfTravelers, appliedOffer),
        [selectedPackage, form.numberOfTravelers, appliedOffer]
    );

    if (loading) return <BookingSkeleton />;
    if (!selectedPackage) return <PackageNotFound />;

    const maxGroupSize = selectedPackage.maxGroupSize || 10;

    const changeTravelers = (delta) =>
        updateField(
            "numberOfTravelers",
            Math.min(maxGroupSize, Math.max(1, form.numberOfTravelers + delta))
        );

    const handleApplyCoupon = async (codeOverride) => {
        const codeToApply = (codeOverride ?? couponInput).trim().toUpperCase();
        if (!codeToApply) return toast.error("Please enter or select a coupon code");

        const matched = availableOffers.find((o) => o.code?.toUpperCase() === codeToApply);
        if (matched && pricing.totalAmount < (matched.minOrderAmount || 0)) {
            setInspectedOffer(matched);
            return toast.info(
                `Minimum booking of ₹${formatINR(matched.minOrderAmount)} required for ${matched.code}`
            );
        }

        try {
            setApplyingCoupon(true);
            const res = await axios.post(
                `${import.meta.env.VITE_OFFER_ENDPOINT}/apply`,
                { code: codeToApply, orderAmount: pricing.totalAmount },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res?.data?.success) {
                setAppliedOffer(res.data.offer);
                setCouponInput(res.data.offer.code);
                setInspectedOffer(null);
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Invalid coupon code");
        } finally {
            setApplyingCoupon(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedOffer(null);
        setCouponInput("");
        toast.info("Coupon removed");
    };

    const handleOfferCardClick = (offer) => {
        if (appliedOffer?.code === offer.code && pricing.isCouponStillEligible) {
            return handleRemoveCoupon();
        }
        if (pricing.totalAmount < (offer.minOrderAmount || 0)) {
            setInspectedOffer((prev) => (prev?._id === offer._id ? null : offer));
            const shortfall = Math.max(0, (offer.minOrderAmount || 0) - pricing.totalAmount);
            return toast.info(
                `Add ₹${formatINR(shortfall)} more to unlock ${offer.code} (Min order: ₹${formatINR(offer.minOrderAmount)})`
            );
        }
        handleApplyCoupon(offer.code);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { travelDate, numberOfTravelers, fullName, email, phone, specialRequests, paymentMethod } = form;

        if (!travelDate) return toast.error("Please select a travel date");
        if (!fullName.trim() || !email.trim() || !phone.trim()) {
            return toast.error("Please fill in all contact details");
        }

        try {
            setSubmitting(true);
            const contactDetails = {
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
            };

            const manualCode = couponInput.trim().toUpperCase();
            const matchedManual = availableOffers.find((o) => o.code?.toUpperCase() === manualCode);
            const isManualEligible = !matchedManual || pricing.totalAmount >= (matchedManual.minOrderAmount || 0);

            const activeCouponCode = pricing.isCouponStillEligible
                ? appliedOffer.code
                : !appliedOffer && manualCode && isManualEligible
                    ? manualCode
                    : "";

            const res = await axios.post(
                `${import.meta.env.VITE_BOOKING_ENDPOINT}/create-booking`,
                {
                    packageId: selectedPackage._id,
                    travelDate,
                    numberOfTravelers,
                    contactDetails,
                    specialRequests: specialRequests.trim(),
                    paymentMethod,
                    ...(activeCouponCode ? { couponCode: activeCouponCode } : {}),
                },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res.data.success) {
                const saved = res.data.booking;
                try {
                    generateBookingReceipt({
                        booking: saved,
                        selectedPackage,
                        travelDate,
                        numberOfTravelers,
                        contactDetails,
                        specialRequests: specialRequests.trim(),
                        paymentMethod,
                        pricePerPerson: saved?.pricePerPerson ?? pricing.pricePerPerson,
                        totalAmount: saved?.subTotal ?? pricing.totalAmount,
                        totalSavings: saved?.packageDiscount ?? pricing.totalSavings,
                        appliedOffer: saved?.couponCode ? { code: saved.couponCode } : null,
                        couponDiscount: saved?.couponDiscount ?? pricing.couponDiscount,
                        finalPayable: saved?.totalAmount ?? pricing.finalPayable,
                    });
                } catch (pdfError) {
                    console.error("PDF receipt generation error:", pdfError);
                }

                toast.success(
                    res.data.message || `Booking confirmed! Receipt downloaded (Ref: ${saved?.bookingCode || ""})`
                );
                navigate("/bookings");
            }
        } catch (error) {
            if (error.response?.status === 409) {
                setAppliedOffer(null);
                setInspectedOffer(null);
                setCouponInput("");
                fetchAvailableOffers();
            }
            toast.error(error.response?.data?.message || "Failed to complete booking. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* Top Bar */}
            <div className="bg-[#f3ece2] px-4 sm:px-6 lg:px-8 py-4 border-b border-stone-200/70">
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                    <button
                        type="button"
                        onClick={() => navigate(`/package/${selectedPackage._id}`)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition cursor-pointer group"
                    >
                        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
                        <span>Back to Package</span>
                    </button>
                    <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
                        Secure Checkout
                    </span>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="mb-8">
                    <p className={SECTION_HEADING_CLS}>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Trip Reservation
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                        Complete Your Booking
                    </h1>
                    <p className="text-sm text-stone-500 mt-1">
                        Confirm your travel dates, traveler count, and contact details below.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* 1. Trip Schedule & Travelers */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 space-y-5">
                            <h2 className={SECTION_HEADING_CLS}>
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                1. Trip Schedule &amp; Travelers
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-2">
                                        Departure Date
                                    </label>
                                    <div className="relative">
                                        <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700 pointer-events-none" />
                                        <input
                                            type="date"
                                            required
                                            min={getTomorrowDateString()}
                                            value={form.travelDate}
                                            onChange={(e) => updateField("travelDate", e.target.value)}
                                            className={INPUT_CLS}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-2">
                                        Number of Travelers{" "}
                                        <span className="text-xs font-normal text-stone-400">(Max {maxGroupSize})</span>
                                    </label>
                                    <div className="h-12 px-3 rounded-xl border border-stone-200 bg-stone-50/70 flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => changeTravelers(-1)}
                                            disabled={form.numberOfTravelers <= 1}
                                            aria-label="Decrease travelers"
                                            className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-600 hover:text-teal-700 disabled:opacity-40 cursor-pointer"
                                        >
                                            <Minus size={15} />
                                        </button>

                                        <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                                            <Users size={16} className="text-teal-700" />
                                            <span>
                                                {form.numberOfTravelers} {form.numberOfTravelers === 1 ? "Person" : "People"}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => changeTravelers(1)}
                                            disabled={form.numberOfTravelers >= maxGroupSize}
                                            aria-label="Increase travelers"
                                            className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-600 hover:text-teal-700 disabled:opacity-40 cursor-pointer"
                                        >
                                            <Plus size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. Lead Traveler Contact */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 space-y-5">
                            <h2 className={SECTION_HEADING_CLS}>
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                2. Lead Traveler Contact
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">Full Name</label>
                                    <div className="relative">
                                        <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                                        <input
                                            type="text"
                                            required
                                            placeholder="Enter lead traveler's full name"
                                            value={form.fullName}
                                            onChange={(e) => updateField("fullName", e.target.value)}
                                            className={INPUT_CLS}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">Email Address</label>
                                        <div className="relative">
                                            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                                            <input
                                                type="email"
                                                required
                                                placeholder="you@example.com"
                                                value={form.email}
                                                onChange={(e) => updateField("email", e.target.value)}
                                                className={INPUT_CLS}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">Phone Number</label>
                                        <div className="relative">
                                            <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                                            <input
                                                type="tel"
                                                required
                                                placeholder="+91 98765 43210"
                                                value={form.phone}
                                                onChange={(e) => updateField("phone", e.target.value)}
                                                className={INPUT_CLS}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-sm font-semibold text-stone-700 flex items-center gap-1.5">
                                            <FileText size={14} className="text-teal-700" />
                                            Special Requests <span className="text-xs font-normal text-stone-400">(Optional)</span>
                                        </label>
                                        <span className="text-[11px] text-stone-400">{form.specialRequests.length}/500</span>
                                    </div>
                                    <textarea
                                        rows={3}
                                        maxLength={500}
                                        value={form.specialRequests}
                                        onChange={(e) => updateField("specialRequests", e.target.value)}
                                        placeholder="Dietary preferences, pickup notes, room requests..."
                                        className="w-full p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 3. Payment Option */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 space-y-4">
                            <h2 className={SECTION_HEADING_CLS}>
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                3. Payment Option
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                {PAYMENT_OPTIONS.map(({ value, title, desc, Icon }) => {
                                    const active = form.paymentMethod === value;
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => updateField("paymentMethod", value)}
                                            className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${active
                                                    ? "border-teal-700 bg-teal-50/50 ring-2 ring-teal-600/15"
                                                    : "border-stone-200 bg-[#FAF8F5] hover:border-stone-300"
                                                }`}
                                        >
                                            <div
                                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${active
                                                        ? "bg-teal-700 text-white"
                                                        : "bg-white text-stone-600 border border-stone-200"
                                                    }`}
                                            >
                                                <Icon size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-stone-900">{title}</p>
                                                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 4. Offers & Promo Coupon */}
                        <CouponSection
                            availableOffers={availableOffers}
                            couponInput={couponInput}
                            setCouponInput={setCouponInput}
                            appliedOffer={appliedOffer}
                            inspectedOffer={inspectedOffer}
                            setInspectedOffer={setInspectedOffer}
                            applyingCoupon={applyingCoupon}
                            pricing={pricing}
                            onApply={handleApplyCoupon}
                            onRemove={handleRemoveCoupon}
                            onOfferCardClick={handleOfferCardClick}
                        />
                    </div>

                    {/* RIGHT COLUMN: Sticky Booking Summary */}
                    <BookingSummaryCard
                        selectedPackage={selectedPackage}
                        form={form}
                        pricing={pricing}
                        appliedOffer={appliedOffer}
                        submitting={submitting}
                    />
                </form>
            </div>
        </div>
    );
};

/* -------------------------------------------------------------------------- */
/*                              SUB-COMPONENTS                                */
/* -------------------------------------------------------------------------- */

const CouponSection = ({
    availableOffers,
    couponInput,
    setCouponInput,
    appliedOffer,
    inspectedOffer,
    setInspectedOffer,
    applyingCoupon,
    pricing,
    onApply,
    onRemove,
    onOfferCardClick,
}) => {
    const { totalAmount, couponDiscount, isCouponStillEligible } = pricing;
    const inspectedShortfall = inspectedOffer
        ? Math.max(0, (inspectedOffer.minOrderAmount || 0) - totalAmount)
        : 0;

    return (
        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h2 className={SECTION_HEADING_CLS}>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    4. Offers &amp; Promo Coupon{" "}
                    <span className="text-[11px] font-normal normal-case text-stone-400">(Optional)</span>
                </h2>
                <Ticket size={16} className="text-teal-700" />
            </div>

            {isCouponStillEligible ? (
                <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Tag size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-emerald-950">
                                Code <span className="font-mono">{appliedOffer.code}</span> applied
                            </p>
                            <p className="text-xs text-emerald-700">
                                You saved ₹{formatINR(couponDiscount)} on this trip
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onRemove}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                        <X size={13} />
                        Remove
                    </button>
                </div>
            ) : (
                <div className="space-y-2.5">
                    {appliedOffer && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-900">
                            <span>
                                Coupon <strong className="font-mono">{appliedOffer.code}</strong> requires a minimum booking of{" "}
                                <strong>₹{formatINR(appliedOffer.minOrderAmount)}</strong>. Add more travelers to re-enable it.
                            </span>
                            <button
                                type="button"
                                onClick={onRemove}
                                className="text-rose-600 font-semibold hover:underline shrink-0 cursor-pointer"
                            >
                                Clear
                            </button>
                        </div>
                    )}

                    <div className="flex gap-2.5">
                        <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="Enter coupon code (optional)"
                            className="flex-1 h-11 px-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case placeholder:text-stone-400 outline-none focus:border-teal-600 focus:bg-white"
                        />
                        <button
                            type="button"
                            disabled={applyingCoupon || !couponInput.trim()}
                            onClick={() => onApply()}
                            className="px-5 h-11 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold disabled:opacity-45 cursor-pointer"
                        >
                            {applyingCoupon ? "Applying..." : "Apply"}
                        </button>
                    </div>
                </div>
            )}

            {availableOffers.length > 0 && (
                <div className="pt-2 space-y-2.5">
                    <p className="text-xs font-semibold text-stone-500">
                        Available Offers (click to apply or view terms):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {availableOffers.map((offer) => {
                            const isApplied = appliedOffer?.code === offer.code && isCouponStillEligible;
                            const meetsMin = totalAmount >= (offer.minOrderAmount || 0);
                            const isInspected = inspectedOffer?._id === offer._id;

                            return (
                                <button
                                    key={offer._id}
                                    type="button"
                                    disabled={applyingCoupon}
                                    onClick={() => onOfferCardClick(offer)}
                                    className={`p-3 rounded-xl border text-left transition cursor-pointer disabled:opacity-50 ${isApplied
                                            ? "border-emerald-500 bg-emerald-50/60"
                                            : meetsMin
                                                ? "border-dashed border-teal-600/40 bg-[#FAF8F5] hover:border-teal-700 hover:bg-teal-50/40"
                                                : isInspected
                                                    ? "border-amber-400 bg-amber-50/50"
                                                    : "border-dashed border-stone-200 bg-stone-50/60 opacity-75 hover:opacity-100 hover:border-amber-400/70"
                                        }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-bold text-teal-800">{offer.code}</span>
                                        <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                                            {offer.discountType === "PERCENTAGE"
                                                ? `${offer.discountValue}% OFF`
                                                : `₹${offer.discountValue} OFF`}
                                        </span>
                                    </div>
                                    <p className="text-xs font-semibold text-stone-800 mt-1 line-clamp-1">{offer.title}</p>
                                    <p className={`text-[11px] mt-0.5 flex items-center gap-1 ${meetsMin ? "text-stone-400" : "text-amber-700 font-medium"}`}>
                                        {meetsMin ? (
                                            isApplied ? "Applied • Click to remove" : "Click to apply"
                                        ) : (
                                            <>
                                                <Info size={11} className="shrink-0" />
                                                <span>Min ₹{formatINR(offer.minOrderAmount)} • Tap for details</span>
                                            </>
                                        )}
                                    </p>
                                </button>
                            );
                        })}
                    </div>

                    {inspectedOffer && (
                        <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-amber-300/80 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-900 border border-teal-200">
                                            {inspectedOffer.code}
                                        </span>
                                        <span className="text-xs font-bold text-stone-900">{inspectedOffer.title}</span>
                                    </div>
                                    {inspectedOffer.description && (
                                        <p className="text-xs text-stone-600 mt-1">{inspectedOffer.description}</p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setInspectedOffer(null)}
                                    aria-label="Close coupon details"
                                    className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-white cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                                <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-700">
                                    Benefit:{" "}
                                    {inspectedOffer.discountType === "PERCENTAGE"
                                        ? `${inspectedOffer.discountValue}% OFF`
                                        : `₹${formatINR(inspectedOffer.discountValue)} OFF`}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                                    Min Order: ₹{formatINR(inspectedOffer.minOrderAmount)}
                                </span>
                                {inspectedOffer.maxDiscountAmount > 0 && (
                                    <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-700">
                                        Max Cap: ₹{formatINR(inspectedOffer.maxDiscountAmount)}
                                    </span>
                                )}
                                {inspectedOffer.validUntil && (
                                    <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-500">
                                        Valid till {new Date(inspectedOffer.validUntil).toLocaleDateString("en-IN")}
                                    </span>
                                )}
                            </div>

                            {inspectedShortfall === 0 ? (
                                <div className="pt-1 flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-emerald-700">
                                        Your booking now qualifies for this offer!
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => onApply(inspectedOffer.code)}
                                        className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                                    >
                                        Apply Now
                                    </button>
                                </div>
                            ) : (
                                <p className="text-xs font-medium text-amber-800">
                                    Current subtotal is ₹{formatINR(totalAmount)}. Add{" "}
                                    <strong>₹{formatINR(inspectedShortfall)}</strong> more to apply this coupon.
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const BookingSummaryCard = ({ selectedPackage, form, pricing, appliedOffer, submitting }) => {
    const { travelDate, numberOfTravelers } = form;
    const { basePrice, netAmount, totalSavings, couponDiscount, finalPayable } = pricing;
    const coverImage = selectedPackage.images?.[0] || FALLBACK_IMAGE;
    const locationLabel = selectedPackage.location || selectedPackage.destination?.name || "Curated Destination";

    return (
        <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_16px_40px_-15px_rgba(15,23,42,0.1)] overflow-hidden">
                <div className="relative h-44 bg-stone-200">
                    <img src={coverImage} alt={selectedPackage.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 text-white">
                        <p className="text-xs font-medium text-amber-300 flex items-center gap-1 capitalize">
                            <MapPin size={13} />
                            {locationLabel}
                        </p>
                        <h3 className="text-lg font-bold leading-snug mt-0.5 line-clamp-1">
                            {selectedPackage.name}
                        </h3>
                    </div>
                </div>

                <div className="p-6 space-y-5">
                    <div className="space-y-2.5 text-sm pb-4 border-b border-stone-100">
                        <div className="flex items-center justify-between">
                            <span className="text-stone-500 flex items-center gap-2">
                                <Clock size={15} className="text-teal-700" />
                                Duration
                            </span>
                            <span className="font-semibold text-stone-800">
                                {selectedPackage.duration?.days} Days / {selectedPackage.duration?.nights} Nights
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-stone-500 flex items-center gap-2">
                                <Calendar size={15} className="text-teal-700" />
                                Departure
                            </span>
                            <span className="font-semibold text-stone-800">
                                {travelDate
                                    ? new Date(`${travelDate}T00:00:00`).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })
                                    : "Select date"}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-stone-500 flex items-center gap-2">
                                <Users size={15} className="text-teal-700" />
                                Travelers
                            </span>
                            <span className="font-semibold text-stone-800">
                                {numberOfTravelers} {numberOfTravelers === 1 ? "Person" : "People"}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between text-stone-600">
                            <span>
                                ₹{formatINR(basePrice)} × {numberOfTravelers}{" "}
                                {numberOfTravelers === 1 ? "traveler" : "travelers"}
                            </span>
                            <span className="font-semibold text-stone-900">₹{formatINR(netAmount)}</span>
                        </div>

                        {totalSavings > 0 && (
                            <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold">
                                <span>Package Discount Applied</span>
                                <span>-₹{formatINR(totalSavings)}</span>
                            </div>
                        )}

                        {couponDiscount > 0 && (
                            <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold">
                                <span>Coupon ({appliedOffer.code})</span>
                                <span>-₹{formatINR(couponDiscount)}</span>
                            </div>
                        )}

                        <div className="pt-3 mt-3 border-t border-stone-200/80 flex items-baseline justify-between">
                            <span className="text-sm font-bold text-stone-900">Total Payable</span>
                            <span className="text-2xl font-bold text-teal-800">₹{formatINR(finalPayable)}</span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                        <CheckCircle2 size={17} />
                        <span>{submitting ? "Confirming Booking..." : "Confirm Booking"}</span>
                    </button>

                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/70 flex items-start gap-2.5">
                        <ShieldCheck size={18} className="text-teal-700 shrink-0 mt-0.5" />
                        <p className="text-xs text-stone-600 leading-relaxed">
                            Your booking price is locked upon confirmation. Free cancellation available prior to trip dispatch.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const BookingSkeleton = () => (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto animate-pulse space-y-6">
            <div className="h-9 w-40 bg-stone-200 rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-5">
                    <div className="h-56 bg-white rounded-2xl border border-stone-200/80" />
                    <div className="h-64 bg-white rounded-2xl border border-stone-200/80" />
                </div>
                <div className="lg:col-span-5">
                    <div className="h-96 bg-white rounded-2xl border border-stone-200/80" />
                </div>
            </div>
        </div>
    </div>
);

const PackageNotFound = () => (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-stone-200/80 p-10 text-center max-w-md shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                <Compass size={28} />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Package not found</h2>
            <p className="text-sm text-stone-500 mt-2">
                We couldn&apos;t load this tour package for booking. Please select an active package first.
            </p>
            <Link
                to="/packages"
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition"
            >
                <ArrowLeft size={16} />
                Browse Packages
            </Link>
        </div>
    </div>
);

export default BookingPage;