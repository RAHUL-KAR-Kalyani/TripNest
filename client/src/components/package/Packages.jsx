import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search, MapPin, Clock, Plus, Users, Sparkles, ArrowRight, Compass, X } from "lucide-react";
import useGetAllPackage from "../../hooks/useGetAllPackage";
import SkeletonLoader from "../extra/SkeletonLoader";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80";

const Packages = () => {
    useGetAllPackage();

    const navigate = useNavigate();
    const { user } = useSelector((store) => store.auth);
    const [searchParams, setSearchParams] = useSearchParams();
    const { packages, loading } = useSelector((store) => store.package);

    const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

    useEffect(() => {
        document.title = "Tour Packages | TripNest";
    }, []);

    const handlePackageClick = (id) => {
        navigate(`/package/${id}`);
    };

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (value.trim()) {
            setSearchParams({ q: value });
        } else {
            setSearchParams({});
        }
    };

    const clearSearch = () => {
        setSearchQuery("");
        setSearchParams({});
    };

    const filteredPackages = useMemo(() => {
        if (!packages) return [];

        const activePackages = packages.filter((item) => item.isActive !== false);

        if (!searchQuery.trim()) return activePackages;

        const q = searchQuery.toLowerCase();
        return activePackages.filter((item) => {
            const destName = typeof item.destination === "object" ? item.destination?.name : "";
            const tourTypeName = typeof item.tourType === "object" ? item.tourType?.name : "";

            return (
                item.name?.toLowerCase().includes(q) ||
                item.description?.toLowerCase().includes(q) ||
                item.location?.toLowerCase().includes(q) ||
                destName?.toLowerCase().includes(q) ||
                tourTypeName?.toLowerCase().includes(q)
            );
        });
    }, [packages, searchQuery]);

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900">
            {/* TOP HEADER BANNER */}
            <section className="bg-[#f3ece2] px-4 sm:px-6 lg:px-8 py-10">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Curated Escapes
                        </p>
                        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight mt-1.5">
                            Explore Tour Packages
                        </h1>
                        <p className="text-sm sm:text-base text-stone-500 mt-2 max-w-xl">
                            Handpicked itineraries crafted for effortless travel. Pick a package to view full details, inclusions, and book your getaway.
                        </p>
                    </div>

                    {user?.role === "Admin" || user?.role === "Employee" ? (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            {/* Search Bar */}
                            <div className="w-full lg:w-96 relative">
                                <Search
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-700"
                                />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    placeholder="Search packages, locations, or tour types..."
                                    className="w-full h-12 pl-11 pr-10 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 shadow-xs outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                                />

                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                                    >
                                        <X size={15} />
                                    </button>
                                )}
                            </div>

                            {/* Add Package */}
                            <Link
                                to="/admin/add-package"
                                className="inline-flex h-12 items-center justify-center gap-2 px-4 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition cursor-pointer group whitespace-nowrap"
                            >
                                <Plus size={15} />
                                Add Package
                            </Link>

                            <Link
                                to="/admin/manage-packages"
                                className="inline-flex h-12 items-center justify-center gap-2 px-4 rounded-xl border border-stone-200 bg-white hover:border-teal-600/30 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold transition whitespace-nowrap"
                            >
                                Manage Packages
                            </Link>
                        </div>
                    ) : (
                        <div className="w-full lg:w-96 relative">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-700"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={handleSearchChange}
                                placeholder="Search packages, locations, or tour types..."
                                className="w-full h-12 pl-11 pr-10 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 shadow-xs outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
                            />

                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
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
                        <SkeletonLoader variant="line" width={150} height={16} />
                    ) : (
                        <p>
                            Showing{" "}
                            <span className="font-semibold text-stone-900">
                                {filteredPackages.length}
                            </span>{" "}
                            {filteredPackages.length === 1 ? "package" : "packages"}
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
                {loading && <SkeletonLoader variant="card" count={6} />}

                {/* EMPTY STATE */}
                {!loading && filteredPackages.length === 0 && (
                    <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center max-w-lg mx-auto my-10 shadow-xs">
                        <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                            <Compass size={28} />
                        </div>
                        <h2 className="text-xl font-bold text-stone-900">
                            No packages found
                        </h2>
                        <p className="text-sm text-stone-500 mt-2">
                            {searchQuery ? `We couldn't find any tour packages matching "${searchQuery}".` : "New curated tour packages are on their way. Check back soon!"}
                        </p>
                        {searchQuery && (
                            <button type="button" onClick={clearSearch}
                                className="mt-6 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition cursor-pointer"
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                )}

                {/* PACKAGES GRID */}
                {!loading && filteredPackages.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPackages.map((packageItem) => {
                            const imageSrc = packageItem.images?.[0] || FALLBACK_IMAGE;

                            const locationLabel = packageItem.location || (typeof packageItem.destination === "object" ? packageItem.destination?.name : null);

                            const tourTypeLabel = typeof packageItem.tourType === "object" ? packageItem.tourType?.name : null;

                            const hasDiscount = packageItem.discountedPrice !== null && packageItem.discountedPrice !== undefined && packageItem.discountedPrice < packageItem.price;

                            const discountPercent = hasDiscount ? Number(((packageItem.price - packageItem.discountedPrice) / packageItem.price) * 100).toFixed(2) : 0;

                            return (
                                <div key={packageItem._id} onClick={() => handlePackageClick(packageItem._id)}
                                    className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-[0_16px_40px_-15px_rgba(15,23,42,0.14)] hover:border-teal-600/30 transition-all duration-300 flex flex-col cursor-pointer"
                                >
                                    {/* Card Image */}
                                    <div className="relative h-56 overflow-hidden bg-stone-100">
                                        <img
                                            src={imageSrc}
                                            alt={packageItem.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-linear-to-t from-slate-950/55 via-transparent to-transparent" />

                                        {/* Top-Left Badges */}
                                        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                                            {Boolean(packageItem.isFeatured) && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-300 text-teal-950 text-[11px] font-bold shadow-xs">
                                                    <Sparkles size={11} />
                                                    Featured
                                                </span>
                                            )}
                                            {tourTypeLabel && (
                                                <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-teal-800 text-xs font-bold shadow-xs">
                                                    {tourTypeLabel}
                                                </span>
                                            )}
                                        </div>

                                        {/* Top-Right Discount Badge */}
                                        {hasDiscount && discountPercent > 0 && (
                                            <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-teal-700 text-white text-xs font-bold shadow-sm">
                                                {discountPercent}% OFF
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-5 flex-1 flex flex-col">
                                        {locationLabel && (
                                            <p className="text-xs font-medium text-stone-500 flex items-center gap-1 mb-1">
                                                <MapPin size={13} className="text-teal-700 shrink-0" />
                                                <span className="truncate capitalize">{locationLabel}</span>
                                            </p>
                                        )}

                                        <h2 className="text-lg capitalize font-bold text-stone-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                                            {packageItem.name}
                                        </h2>

                                        <p className="text-sm text-stone-500 mt-2 line-clamp-2 leading-relaxed">
                                            {packageItem.description}
                                        </p>

                                        {/* Meta Info: Duration & Group Size */}
                                        <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-stone-600">
                                            {packageItem.duration && (
                                                <span className="inline-flex items-center gap-1.5 font-medium">
                                                    <Clock size={14} className="text-teal-700" />
                                                    {packageItem.duration.days}D / {packageItem.duration.nights}N
                                                </span>
                                            )}

                                            {packageItem.maxGroupSize && (
                                                <span className="inline-flex items-center gap-1.5 font-medium">
                                                    <Users size={14} className="text-teal-700" />
                                                    Max {packageItem.maxGroupSize}
                                                </span>
                                            )}
                                        </div>

                                        {/* Card Footer: Price & CTA */}
                                        <div className="pt-4 mt-5 border-t border-stone-100 flex items-end justify-between gap-3">
                                            <div>
                                                <p className="text-[11px] text-stone-400 uppercase font-semibold">
                                                    Per Person
                                                </p>
                                                <div className="flex items-baseline gap-2">
                                                    <p className="text-lg font-bold text-teal-800">
                                                        ₹{Number(hasDiscount ? packageItem.discountedPrice : packageItem.price).toLocaleString("en-IN")}
                                                    </p>
                                                    {hasDiscount && (
                                                        <span className="text-xs text-stone-400 line-through">
                                                            ₹{Number(packageItem.price).toLocaleString("en-IN")}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 group-hover:bg-teal-700 text-teal-800 group-hover:text-white text-xs font-bold transition-colors">
                                                <span>View Details</span>
                                                <ArrowRight
                                                    size={14}
                                                    className="transition-transform group-hover:translate-x-0.5"
                                                />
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

export default Packages;