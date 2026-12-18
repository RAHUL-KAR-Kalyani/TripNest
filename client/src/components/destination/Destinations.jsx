import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search, MapPin, Plus, Compass, ArrowRight, X, Tag } from "lucide-react";
import useGetAllDestination from "../../hooks/useGetAllDestination";
import SkeletonLoader from "../extra/SkeletonLoader";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80";

const Destinations = () => {
    useGetAllDestination();

    const navigate = useNavigate();
    const { user } = useSelector((store) => store.auth);
    const { destinations, loading } = useSelector((store) => store.destination);

    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        document.title = "Destinations | TripNest";
    }, []);

    const handleDestinationClick = (id) => {
        navigate(`/destination/${id}`);
    };

    const filteredDestinations = useMemo(() => {
        if (!destinations) return [];
        if (!searchQuery.trim()) return destinations;

        const q = searchQuery.toLowerCase();
        return destinations.filter((dest) => {
            const tourTypeName = typeof dest.tourType === "object" ? dest.tourType?.name : dest.tourType;

            return (
                dest.name?.toLowerCase().includes(q) ||
                dest.description?.toLowerCase().includes(q) ||
                dest.country?.toLowerCase().includes(q) ||
                dest.location?.toLowerCase().includes(q) ||
                tourTypeName?.toLowerCase().includes(q)
            );
        });
    }, [destinations, searchQuery]);

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900">
            {/* TOP HEADER BANNER */}
            <section className="bg-[#f3ece2] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-10">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Where To Next
                        </p>
                        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight mt-1.5">
                            Explore Destinations
                        </h1>
                        <p className="text-sm sm:text-base text-stone-500 mt-2 max-w-xl">
                            Discover handpicked regions, coastal escapes, and mountain retreats curated for your next journey.
                        </p>
                    </div>

                    {user?.role === "Admin" || user?.role === "Employee" ? (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            {/* Search Bar */}
                            <div className="w-full lg:w-96 relative">
                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-700" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search destinations or tour types..."
                                    className="w-full h-12 pl-11 pr-10 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 shadow-xs outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                                />

                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                                    >
                                        <X size={15} />
                                    </button>
                                )}
                            </div>

                            {/* Add Destination */}
                            <Link
                                to="/admin/add-destination"
                                className="inline-flex h-12 items-center justify-center gap-2 px-4 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition cursor-pointer group whitespace-nowrap"
                            >
                                <Plus size={15} />
                                Add Destination
                            </Link>

                            <Link
                                to="/admin/manage-destinations"
                                className="inline-flex h-12 items-center justify-center gap-2 px-4 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition whitespace-nowrap"
                            >
                                Manage Destinations
                            </Link>
                        </div>
                    ) : (
                        <div className="w-full lg:w-96 relative">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-700" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search destinations or tour types..."
                                className="w-full h-12 pl-11 pr-10 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 shadow-xs outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                            />

                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery("")}
                                    aria-label="Clear search"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* MAIN CONTENT */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Results Count */}
                <div className="flex items-center justify-between mb-6 text-sm text-stone-500">
                    {loading ? (
                        <SkeletonLoader variant="line" width={160} height={16} />
                    ) : (
                        <p>
                            Showing{" "}
                            <span className="font-semibold text-stone-900">
                                {filteredDestinations.length}
                            </span>{" "}
                            {filteredDestinations.length === 1 ? "destination" : "destinations"}
                            {searchQuery && (
                                <span>
                                    {" "}
                                    for <span className="font-semibold text-teal-700">&quot;{searchQuery}&quot;</span>
                                </span>
                            )}
                        </p>
                    )}
                </div>

                {/* LOADING SKELETON */}
                {loading && (
                    <SkeletonLoader
                        variant="card"
                        count={6}
                        className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6"
                    />
                )}

                {/* EMPTY STATE */}
                {!loading && filteredDestinations.length === 0 && (
                    <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center max-w-lg mx-auto my-10 shadow-xs">
                        <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                            <Compass size={28} />
                        </div>
                        <h2 className="text-xl font-bold text-stone-900">
                            No destinations found
                        </h2>
                        <p className="text-sm text-stone-500 mt-2">
                            {searchQuery
                                ? `We couldn't find any destinations matching "${searchQuery}".`
                                : "New destinations are being added soon. Check back shortly!"}
                        </p>
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="mt-6 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition cursor-pointer"
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                )}

                {/* DESTINATIONS GRID */}
                {!loading && filteredDestinations.length > 0 && (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
                        {filteredDestinations.map((destination) => {
                            const imageSrc = destination.image || destination.images?.[0] || FALLBACK_IMAGE;

                            const tourTypeLabel =
                                typeof destination.tourType === "object"
                                    ? destination.tourType?.name
                                    : null;

                            return (
                                <div
                                    key={destination._id}
                                    onClick={() => handleDestinationClick(destination._id)}
                                    className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-[0_16px_40px_-15px_rgba(15,23,42,0.14)] hover:border-teal-600/30 transition-all duration-300 flex flex-col cursor-pointer"
                                >
                                    {/* Card Image */}
                                    <div className="relative h-56 overflow-hidden bg-stone-100">
                                        <img
                                            src={imageSrc}
                                            alt={destination.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-linear-to-t from-slate-950/55 via-transparent to-transparent" />

                                        {/* Tour Type Badge */}
                                        {tourTypeLabel && (
                                            <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-teal-800 text-xs font-bold shadow-xs">
                                                <Tag size={11} />
                                                {tourTypeLabel}
                                            </span>
                                        )}

                                        {/* Optional Country / Location Overlay */}
                                        {(destination.country || destination.location) && (
                                            <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                                                <MapPin size={13} />
                                                {destination.location || destination.country}
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-5 flex-1 flex flex-col">
                                        <h2 className="text-lg font-bold text-stone-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                                            {destination.name}
                                        </h2>

                                        <p className="text-sm text-stone-500 mt-2 line-clamp-3 leading-relaxed">
                                            {destination.description || "Explore curated packages and local experiences in this destination."}
                                        </p>

                                        {/* Card Footer */}
                                        <div className="pt-4 mt-5 border-t border-stone-100 flex items-center justify-between gap-3">
                                            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                                                Destination
                                            </span>

                                            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 group-hover:bg-teal-700 text-teal-800 group-hover:text-white text-xs font-bold transition-colors">
                                                <span>Explore</span>
                                                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Destinations;