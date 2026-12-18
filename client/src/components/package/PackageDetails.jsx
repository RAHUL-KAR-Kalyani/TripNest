import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, MapPin, Clock, Users, Sparkles, CheckCircle2, XCircle, Compass, ShieldCheck, Calendar, Tag, ArrowRight, BedDouble, Utensils, ChevronDown } from "lucide-react";
import useGetPackageById from "../../hooks/useGetPackageById";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80";

const PackageDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    useGetPackageById(id);

    const { selectedPackage, loading } = useSelector((store) => store.package);
    const [activeImage, setActiveImage] = useState(0);
    const [openDays, setOpenDays] = useState({ 0: true });

    useEffect(() => {
        if (selectedPackage?.name) {
            document.title = `${selectedPackage.name} | TripNest`;
        } else {
            document.title = "Package Details | TripNest";
        }
        setActiveImage(0);
        setOpenDays({ 0: true });
    }, [selectedPackage]);

    // Loading Skeleton
    if (loading) {
        return (
            <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-7xl mx-auto animate-pulse space-y-6">
                    <div className="h-9 w-36 bg-stone-200 rounded-xl" />
                    <div className="h-80 sm:h-105 w-full bg-stone-200 rounded-3xl" />
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-8 space-y-4">
                            <div className="h-8 w-2/3 bg-stone-200 rounded-xl" />
                            <div className="h-4 w-full bg-stone-200 rounded-lg" />
                            <div className="h-4 w-5/6 bg-stone-200 rounded-lg" />
                            <div className="h-48 w-full bg-white rounded-2xl border border-stone-200/80" />
                        </div>
                        <div className="lg:col-span-4">
                            <div className="h-72 w-full bg-white rounded-2xl border border-stone-200/80" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Not Found State
    if (!selectedPackage) {
        return (
            <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] flex items-center justify-center p-6">
                <div className="bg-white rounded-3xl border border-stone-200/80 p-10 text-center max-w-md shadow-xs">
                    <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                        <Compass size={28} />
                    </div>
                    <h2 className="text-xl font-bold text-stone-900">Package not found</h2>
                    <p className="text-sm text-stone-500 mt-2">
                        The tour package you&apos;re looking for may have been removed or is no longer available.
                    </p>
                    <Link to="/packages"
                        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                    >
                        <ArrowLeft size={16} />
                        Back to Packages
                    </Link>
                </div>
            </div>
        );
    }

    const images = selectedPackage.images?.length > 0 ? selectedPackage.images : [FALLBACK_IMAGE];
    const locationLabel = selectedPackage.location;

    const hasDiscount = selectedPackage.discountedPrice !== null && selectedPackage.discountedPrice !== undefined && selectedPackage.discountedPrice < selectedPackage.price;

    const discountPercent = hasDiscount ? Number(((selectedPackage.price - selectedPackage.discountedPrice) / selectedPackage.price) * 100).toFixed(2) : 0;

    const finalPrice = hasDiscount ? selectedPackage.discountedPrice : selectedPackage.price;

    const itineraryList = Array.isArray(selectedPackage?.itinerary?.days)
        ? selectedPackage.itinerary.days
        : selectedPackage?.itinerary && typeof selectedPackage.itinerary === "object"
            ? [selectedPackage.itinerary]
            : [];

    const allExpanded = itineraryList.length > 0 && itineraryList.every((_, idx) => Boolean(openDays[idx]));

    const toggleDay = (idx) => {
        setOpenDays((prev) => ({ ...prev, [idx]: !prev[idx] }));
    };

    const toggleAllDays = () => {
        if (allExpanded) {
            setOpenDays({});
        } else {
            const nextState = {};
            itineraryList.forEach((_, idx) => { nextState[idx] = true; });
            setOpenDays(nextState);
        }
    };

    const handleBookNow = () => {
        navigate(`/book/${selectedPackage._id}`);
    };

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* Top Navigation Bar */}
            <div className="bg-[#f3ece2] px-4 sm:px-6 lg:px-8 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <button type="button" onClick={() => navigate("/packages")}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition cursor-pointer group"
                    >
                        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
                        <span>Back to Packages</span>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
                {/* IMAGE GALLERY */}
                <div className="space-y-3">
                    <div className="relative h-72 sm:h-105 lg:h-120 w-full rounded-3xl overflow-hidden bg-stone-200 border border-stone-200/80 shadow-sm">
                        <img src={images[activeImage] || FALLBACK_IMAGE} alt={selectedPackage.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950/65 via-transparent to-transparent" />

                        {/* Badges */}
                        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                            {Boolean(selectedPackage.isFeatured) && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-300 text-teal-950 text-xs font-bold shadow-sm">
                                    <Sparkles size={13} />
                                    Featured Package
                                </span>
                            )}
                            {selectedPackage.tourType?.name && (
                                <span className="px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-teal-800 text-xs font-bold shadow-sm">
                                    {selectedPackage.tourType.name}
                                </span>
                            )}
                        </div>

                        {hasDiscount && discountPercent > 0 && (
                            <span className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-teal-700 text-white text-xs font-bold shadow-md">
                                {discountPercent}% OFF
                            </span>
                        )}

                        {/* Title Overlay on Hero */}
                        <div className="absolute bottom-5 left-5 right-5 text-white">
                            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-300">
                                <MapPin size={15} />
                                <span className="capitalize">{locationLabel}</span>
                                {selectedPackage.destination?.name &&
                                    selectedPackage.location &&
                                    selectedPackage.location !== selectedPackage.destination.name && (
                                        <span className="text-white/75 capitalize">
                                            · {selectedPackage.destination.name}
                                        </span>
                                    )}
                            </p>
                            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mt-1">
                                {selectedPackage.name}
                            </h1>
                        </div>
                    </div>

                    {/* Thumbnail Strip */}
                    {images.length > 1 && (
                        <div className="flex items-center gap-3 overflow-x-auto pb-1">
                            {images.map((img, idx) => (
                                <button key={idx} type="button" onClick={() => setActiveImage(idx)}
                                    className={`relative h-16 w-24 sm:h-20 sm:w-28 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${activeImage === idx
                                        ? "border-teal-700 ring-2 ring-teal-600/20"
                                        : "border-transparent opacity-70 hover:opacity-100"
                                        }`}
                                >
                                    <img src={img} alt={`${selectedPackage.name} ${idx + 1}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* MAIN 12-COLUMN CONTENT */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN: Package Details */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Quick Meta Bar */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <Clock size={18} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                        Duration
                                    </p>
                                    <p className="text-sm font-bold text-stone-900">
                                        {selectedPackage.duration?.days} Days /{" "}
                                        {selectedPackage.duration?.nights} Nights
                                    </p>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <Users size={18} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                        Group Size
                                    </p>
                                    <p className="text-sm font-bold text-stone-900">
                                        Max {selectedPackage.maxGroupSize || 10} People
                                    </p>
                                </div>
                            </div>

                            <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <Tag size={18} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                        Tour Type
                                    </p>
                                    <p className="text-sm font-bold text-stone-900 truncate">
                                        {selectedPackage.tourType?.name || "Curated Tour"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Overview / Description */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-3 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Overview
                            </h2>
                            <p className="text-stone-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                                {selectedPackage.description}
                            </p>
                        </div>

                        {/* Highlights */}
                        {selectedPackage.highlights?.length > 0 && (
                            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                                <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-4 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                    Trip Highlights
                                </h2>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {selectedPackage.highlights.map((item, idx) => (
                                        <li
                                            key={idx}
                                            className="flex items-start gap-2.5 text-sm text-stone-700 p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/60"
                                        >
                                            <Sparkles size={16} className="text-amber-500 shrink-0 mt-0.5" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Inclusions & Exclusions */}
                        {(selectedPackage.inclusions?.length > 0 ||
                            selectedPackage.exclusions?.length > 0) && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {selectedPackage.inclusions?.length > 0 && (
                                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-4 flex items-center gap-2">
                                                <CheckCircle2 size={15} className="text-emerald-600" />
                                                What&apos;s Included
                                            </h3>
                                            <ul className="space-y-2.5">
                                                {selectedPackage.inclusions.map((inc, idx) => (
                                                    <li
                                                        key={idx}
                                                        className="flex items-start gap-2.5 text-sm text-stone-700"
                                                    >
                                                        <CheckCircle2
                                                            size={16}
                                                            className="text-emerald-600 shrink-0 mt-0.5"
                                                        />
                                                        <span>{inc}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {selectedPackage.exclusions?.length > 0 && (
                                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-stone-600 mb-4 flex items-center gap-2">
                                                <XCircle size={15} className="text-rose-500" />
                                                What&apos;s Excluded
                                            </h3>
                                            <ul className="space-y-2.5">
                                                {selectedPackage.exclusions.map((exc, idx) => (
                                                    <li
                                                        key={idx}
                                                        className="flex items-start gap-2.5 text-sm text-stone-600"
                                                    >
                                                        <XCircle
                                                            size={16}
                                                            className="text-rose-500 shrink-0 mt-0.5"
                                                        />
                                                        <span>{exc}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                        {/* Collapsible Day-by-Day Itinerary */}
                        {itineraryList.length > 0 && (
                            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                                <div className="flex items-center justify-between gap-4 mb-5">
                                    <div>
                                        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                            Itinerary Details
                                        </h2>
                                        {Array.isArray(selectedPackage?.itinerary?.days) &&
                                            selectedPackage?.itinerary?.title && (
                                                <p className="text-base font-bold text-stone-900 mt-1">
                                                    {selectedPackage.itinerary.title}
                                                </p>
                                            )}
                                    </div>

                                    {itineraryList.length > 1 && (
                                        <button type="button" onClick={toggleAllDays}
                                            className="text-xs font-semibold text-teal-700 hover:text-teal-800 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100/80 transition cursor-pointer shrink-0"
                                        >
                                            {allExpanded ? "Collapse All" : "Expand All"}
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    {itineraryList.map((item, idx) => {
                                        const isOpen = Boolean(openDays[idx]);

                                        return (
                                            <div key={item._id || idx}
                                                className={`rounded-2xl border transition-colors ${isOpen
                                                    ? "bg-[#FAF8F5] border-teal-600/30"
                                                    : "bg-[#FAF8F5]/70 border-stone-200/70 hover:border-stone-300"
                                                    }`}
                                            >
                                                {/* Clickable Day Header */}
                                                <button type="button" onClick={() => toggleDay(idx)} aria-expanded={isOpen}
                                                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                                                >
                                                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0">
                                                        <span className="px-2.5 py-1 rounded-lg bg-teal-700 text-white text-xs font-bold uppercase tracking-wider shrink-0">
                                                            Day {item.day || idx + 1}
                                                        </span>
                                                        {item.title && (
                                                            <h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                                                                {item.title}
                                                            </h3>
                                                        )}
                                                    </div>

                                                    <span
                                                        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${isOpen
                                                            ? "bg-teal-700 border-teal-700 text-white"
                                                            : "bg-white border-stone-200 text-stone-600"
                                                            }`}
                                                    >
                                                        <ChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                                                    </span>
                                                </button>

                                                {/* Collapsible Day Content */}
                                                {isOpen && (
                                                    <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-stone-200/70 space-y-4">
                                                        {item.description && (
                                                            <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                                                                {item.description}
                                                            </p>
                                                        )}

                                                        {/* Activities */}
                                                        {item.activities?.length > 0 && (
                                                            <div>
                                                                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                                                                    Planned Activities
                                                                </p>
                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                    {item.activities.map((activity, actIdx) => (
                                                                        <div key={actIdx}
                                                                            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-stone-200/70 text-xs sm:text-sm text-stone-700"
                                                                        >
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0" />
                                                                            <span className="capitalize">{activity}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Accommodation & Meals */}
                                                        {(item.accommodation || item.meals?.length > 0) && (
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-stone-200/70">
                                                                {item.accommodation && (
                                                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-stone-200/70">
                                                                        <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                                                            <BedDouble size={16} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                                                                Accommodation
                                                                            </p>
                                                                            <p className="text-xs sm:text-sm font-semibold text-stone-800 capitalize mt-0.5">
                                                                                {item.accommodation}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {item.meals?.length > 0 && (
                                                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-stone-200/70">
                                                                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                                                                            <Utensils size={16} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                                                                Meals Included
                                                                            </p>
                                                                            <div className="flex flex-wrap gap-1.5 mt-1">
                                                                                {item.meals.map((meal, mealIdx) => (
                                                                                    <span key={mealIdx}
                                                                                        className="px-2.5 py-0.5 rounded-full bg-[#F6F3EE] text-stone-800 text-xs font-semibold capitalize"
                                                                                    >
                                                                                        {meal}
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Sticky Booking Card */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_16px_40px_-15px_rgba(15,23,42,0.1)] overflow-hidden">
                            {/* Price Header */}
                            <div className="p-6 bg-[#F6F3EE] border-b border-stone-200/80">
                                <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                                    Package Price
                                </p>
                                <div className="flex items-baseline gap-2.5 mt-1.5">
                                    <span className="text-3xl font-bold text-stone-900">
                                        ₹{Number(finalPrice).toLocaleString("en-IN")}
                                    </span>
                                    {hasDiscount && (
                                        <span className="text-sm text-stone-400 line-through">
                                            ₹{Number(selectedPackage.price).toLocaleString("en-IN")}
                                        </span>
                                    )}
                                    <span className="text-xs text-stone-500">/ person</span>
                                </div>
                            </div>

                            {/* Summary Rows */}
                            <div className="p-6 space-y-5">
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-stone-500 flex items-center gap-2">
                                            <MapPin size={15} className="text-teal-700" />
                                            Destination
                                        </span>
                                        <span className="font-semibold text-stone-800">
                                            {selectedPackage.destination?.name || locationLabel}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-stone-500 flex items-center gap-2">
                                            <Calendar size={15} className="text-teal-700" />
                                            Duration
                                        </span>
                                        <span className="font-semibold text-stone-800">
                                            {selectedPackage.duration?.days}D /{" "}
                                            {selectedPackage.duration?.nights}N
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-stone-500 flex items-center gap-2">
                                            <Users size={15} className="text-teal-700" />
                                            Max Group
                                        </span>
                                        <span className="font-semibold text-stone-800">
                                            {selectedPackage.maxGroupSize || 10} Travelers
                                        </span>
                                    </div>
                                </div>

                                <button type="button" onClick={handleBookNow}
                                    className="w-full h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Book This Package</span>
                                    <ArrowRight size={16} />
                                </button>

                                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/70 flex items-start gap-2.5">
                                    <ShieldCheck size={18} className="text-teal-700 shrink-0 mt-0.5" />
                                    <p className="text-xs text-stone-600 leading-relaxed">
                                        Instant confirmation, verified stays, and 24/7 TripNest support included.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageDetails;