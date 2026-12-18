import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    ArrowLeft,
    MapPin,
    Tag,
    Compass,
    Map,
    ArrowRight,
    Sparkles,
    ShieldCheck,
    Globe
} from "lucide-react";
import useGetDestinationById from "../../hooks/useGetDestinationById";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80";

const DestinationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    useGetDestinationById(id);

    const { selectedDestination, detailsLoading } = useSelector(
        (store) => store.destination
    );
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        if (selectedDestination?.name) {
            document.title = `${selectedDestination.name} | TripNest`;
        } else {
            document.title = "Destination Details | TripNest";
        }
        setActiveImage(0);
    }, [selectedDestination]);

    // Loading Skeleton
    if (detailsLoading) {
        return (
            <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-7xl mx-auto animate-pulse space-y-6">
                    <div className="h-9 w-40 bg-stone-200 rounded-xl" />
                    <div className="h-80 sm:h-105 w-full bg-stone-200 rounded-3xl" />
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-8 space-y-4">
                            <div className="h-8 w-1/2 bg-stone-200 rounded-xl" />
                            <div className="h-4 w-full bg-stone-200 rounded-lg" />
                            <div className="h-4 w-5/6 bg-stone-200 rounded-lg" />
                            <div className="h-44 w-full bg-white rounded-2xl border border-stone-200/80" />
                        </div>
                        <div className="lg:col-span-4">
                            <div className="h-64 w-full bg-white rounded-2xl border border-stone-200/80" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Not Found State
    if (!selectedDestination) {
        return (
            <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] flex items-center justify-center p-6">
                <div className="bg-white rounded-3xl border border-stone-200/80 p-10 text-center max-w-md shadow-xs">
                    <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                        <Compass size={28} />
                    </div>
                    <h2 className="text-xl font-bold text-stone-900">
                        Destination not found
                    </h2>
                    <p className="text-sm text-stone-500 mt-2">
                        The destination you're looking for may have been moved or is no longer available.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/destinations")}
                        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition cursor-pointer"
                    >
                        <ArrowLeft size={16} />
                        Back to Destinations
                    </button>
                </div>
            </div>
        );
    }

    const images =
        selectedDestination.images?.length > 0
            ? selectedDestination.images
            : [selectedDestination.image || FALLBACK_IMAGE];

    const tourTypeLabel =
        typeof selectedDestination.tourType === "object"
            ? selectedDestination.tourType?.name
            : selectedDestination.tourType;

    const statesList = selectedDestination.states || [];

    const handleExplorePackages = () => {
        navigate(`/packages?q=${encodeURIComponent(selectedDestination.name)}`);
    };

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            
            {/* Top Navigation Bar */}
            <div className="bg-[#f3ece2] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <button
                        type="button"
                        onClick={() => navigate("/destinations")}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition cursor-pointer group"
                    >
                        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
                        <span>Back to Destinations</span>
                    </button>

                    {/* <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500">
                        <Link to="/destinations" className="hover:text-teal-700 transition">
                            Destinations
                        </Link>
                        <span>/</span>
                        <span className="text-stone-800 font-semibold truncate max-w-xs">
                            {selectedDestination.name}
                        </span>
                    </div> */}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
                {/* HERO IMAGE GALLERY */}
                <div className="space-y-3">
                    <div className="relative h-72 sm:h-105 lg:h-120 w-full rounded-3xl overflow-hidden bg-stone-200 border border-stone-200/80 shadow-sm">
                        <img
                            src={images[activeImage] || FALLBACK_IMAGE}
                            alt={selectedDestination.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950/70 via-slate-900/15 to-transparent" />

                        {/* Top-Left Badges */}
                        <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-300 text-teal-950 text-xs font-bold shadow-sm">
                                <Sparkles size={13} />
                                Featured Destination
                            </span>

                            {tourTypeLabel && (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-teal-800 text-xs font-bold shadow-sm">
                                    <Tag size={12} />
                                    {tourTypeLabel}
                                </span>
                            )}
                        </div>

                        {/* Title Overlay */}
                        <div className="absolute bottom-5 left-5 right-5 text-white">
                            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-300">
                                <MapPin size={15} />
                                <span>
                                    {selectedDestination.country ||selectedDestination.location ||"Curated Travel Region"}
                                </span>
                            </p>
                            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mt-1">
                                {selectedDestination.name}
                            </h1>
                        </div>
                    </div>

                    {/* Thumbnail Strip (if multiple images exist) */}
                    {images.length > 1 && (
                        <div className="flex items-center gap-3 overflow-x-auto pb-1">
                            {images.map((img, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveImage(idx)}
                                    className={`relative h-16 w-24 sm:h-20 sm:w-28 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${activeImage === idx
                                            ? "border-teal-700 ring-2 ring-teal-600/20"
                                            : "border-transparent opacity-70 hover:opacity-100"
                                        }`}
                                >
                                    <img
                                        src={img}
                                        alt={`${selectedDestination.name} ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* MAIN 12-COLUMN CONTENT */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN: Description & States */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Quick Meta Strip */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <Globe size={18} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                        Destination
                                    </p>
                                    <p className="text-sm font-bold text-stone-900 truncate">
                                        {selectedDestination.name}
                                    </p>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                    <Tag size={18} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                        Tour Style
                                    </p>
                                    <p className="text-sm font-bold text-stone-900 truncate">
                                        {tourTypeLabel || "All Experiences"}
                                    </p>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                        States Covered
                                    </p>
                                    <p className="text-sm font-bold text-stone-900">
                                        {statesList.length > 0
                                            ? `${statesList.length} ${statesList.length === 1 ? "State" : "States"}`
                                            : "Multiple Regions"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* About Destination */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-3 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                About {selectedDestination.name}
                            </h2>
                            <p className="text-stone-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                                {selectedDestination.description ||
                                    "Discover scenic landscapes, authentic local culture, and curated itineraries across this destination."}
                            </p>
                        </div>

                        {/* States / Regions Card */}
                        {statesList.length > 0 && (
                            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                                <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-4 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                    States &amp; Regions Included
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {statesList.map((state, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/70 text-sm font-semibold text-stone-800"
                                        >
                                            <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                                <MapPin size={14} />
                                            </div>
                                            <span className="truncate">{state}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Sticky Explore Packages Card */}
                    <div className="lg:col-span-4 lg:sticky lg:top-24">
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_16px_40px_-15px_rgba(15,23,42,0.1)] overflow-hidden">
                            <div className="p-6 bg-[#F6F3EE] border-b border-stone-200/80">
                                <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                                    Plan Your Trip
                                </p>
                                <h3 className="text-xl font-bold text-stone-900 mt-1">
                                    Explore {selectedDestination.name}
                                </h3>
                                <p className="text-xs text-stone-500 mt-1">
                                    Browse handpicked tour packages available for this destination.
                                </p>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-stone-500 flex items-center gap-2">
                                            <MapPin size={15} className="text-teal-700" />
                                            Region
                                        </span>
                                        <span className="font-semibold text-stone-800">
                                            {selectedDestination.name}
                                        </span>
                                    </div>

                                    {tourTypeLabel && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-stone-500 flex items-center gap-2">
                                                <Tag size={15} className="text-teal-700" />
                                                Tour Type
                                            </span>
                                            <span className="font-semibold text-stone-800">
                                                {tourTypeLabel}
                                            </span>
                                        </div>
                                    )}

                                    {statesList.length > 0 && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-stone-500 flex items-center gap-2">
                                                States
                                            </span>
                                            <span className="font-semibold text-stone-800">
                                                {statesList.length}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleExplorePackages}
                                    className="w-full h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>View Tour Packages</span>
                                    <ArrowRight size={16} />
                                </button>

                                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/70 flex items-start gap-2.5">
                                    <ShieldCheck size={18} className="text-teal-700 shrink-0 mt-0.5" />
                                    <p className="text-xs text-stone-600 leading-relaxed">
                                        Verified local guides, curated stays, and flexible itineraries with 24/7 support.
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

export default DestinationDetails;