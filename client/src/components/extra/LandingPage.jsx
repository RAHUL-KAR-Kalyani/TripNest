import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search, MapPin, ArrowRight, Compass, ShieldCheck, Headphones, Sparkles, Clock, Tag } from "lucide-react";
import MonthPicker from "./MonthPicker";
import useGetAllDestination from "../../hooks/useGetAllDestination";
import useGetAllPackages from "../../hooks/useGetAllPackage";

const FALLBACK_DESTINATION_IMAGE = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80";

const FALLBACK_PACKAGE_IMAGE = "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80";

const FEATURES = [
    {
        icon: <Compass size={22} />,
        title: "Handpicked Itineraries",
        desc: "Every route is curated by local travel experts for authentic, unhurried experiences.",
    },
    {
        icon: <ShieldCheck size={22} />,
        title: "Verified Stays & Guides",
        desc: "Partnered with trusted boutique stays and certified guides across 120+ destinations.",
    },
    {
        icon: <Sparkles size={22} />,
        title: "Transparent Pricing",
        desc: "Clear package breakdowns with zero hidden fees and flexible booking options.",
    },
    {
        icon: <Headphones size={22} />,
        title: "24/7 Trip Support",
        desc: "Real human assistance before, during, and after your journey whenever you need it.",
    },
];

const LandingPage = () => {
    useGetAllDestination();
    useGetAllPackages();

    const { destinations = [], loading: destinationLoading } = useSelector((store) => store.destination);
    const { packages = [], loading: packageLoading } = useSelector((store) => store.package);

    const [searchQuery, setSearchQuery] = useState("");
    const [travelMonth, setTravelMonth] = useState("");
    const navigate = useNavigate();

    // Active destinations from backend (up to 4 cards)
    const featuredDestinations = useMemo(() => {
        return destinations.filter((dest) => dest.isActive !== false).slice(0, 4);
    }, [destinations]);

    // Active featured packages from backend (up to 3 cards)
    const popularPackages = useMemo(() => {
        const active = packages.filter((pkg) => pkg.isActive !== false);
        const featured = active.filter((pkg) => pkg.isFeatured);
        return (featured.length > 0 ? featured : active).slice(0, 3);
    }, [packages]);

    const handleSearch = (e) => {
        e.preventDefault();

        const params = new URLSearchParams();

        if (searchQuery.trim()) {
            params.set("q", searchQuery.trim());
        }

        if (travelMonth) {
            params.set("month", travelMonth);
        }

        navigate(`/packages${params.toString() ? `?${params.toString()}` : ""}`);
    };

    return (
        <div className="w-full bg-[#FAF8F5] text-stone-900">
            {/* HERO SECTION */}
            <section className="relative min-h-[87vh] flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8 py-16">
                {/* Background Image */}
                <img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=80" alt="Scenic mountain lake"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Ocean-Teal Gradient Overlay */}
                <div className="absolute inset-0 bg-linear-to-b from-slate-950/60 via-teal-950/55 to-teal-950/85" />

                <div className="relative z-10 w-full max-w-7xl mx-auto text-center text-white">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-amber-200 text-xs font-semibold tracking-wide mb-6">
                        <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                        Explore Handpicked Destinations
                    </span>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                        Discover places that
                        <span className="block text-amber-300 font-serif italic font-normal mt-2">
                            stay with you forever.
                        </span>
                    </h1>

                    <p className="mt-5 text-white/85 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed">
                        From misty mountain escapes to sun-drenched coastlines, TripNest
                        crafts seamless tour packages tailored for every kind of explorer.
                    </p>

                    {/* Quick Search Bar */}
                    <form onSubmit={handleSearch}
                        className="mt-4 max-w-3xl mx-auto p-2 rounded-2xl bg-white/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(15,23,42,0.25)] border border-white/40 grid grid-cols-1 sm:grid-cols-12 gap-2"
                    >
                        <div className="sm:col-span-6 relative flex items-center">
                            <MapPin size={18} className="absolute left-3.5 text-teal-700 shrink-0" />
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Where do you want to go?"
                                className="w-full h-12 pl-10 pr-3 rounded-xl bg-stone-50 text-stone-800 text-sm placeholder:text-stone-400 outline-none focus:bg-white focus:ring-2 focus:ring-teal-600/20"
                            />
                        </div>

                        <div className="sm:col-span-3">
                            <MonthPicker value={travelMonth} onChange={setTravelMonth} />
                        </div>

                        <button type="submit"
                            className="sm:col-span-3 h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-teal-700/25 transition-all active:scale-[0.98] cursor-pointer"
                        >
                            <Search size={16} />
                            <span>Explore</span>
                        </button>
                    </form>

                    {/* Trust Stats */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-white/80">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-base">15K+</span>
                            <span>Happy Travelers</span>
                        </div>

                        <span className="hidden sm:inline text-white/30">•</span>

                        <div className="flex items-center gap-2">
                            <span className="font-bold text-amber-300 text-base">4.9 ★</span>
                            <span>Average Rating</span>
                        </div>

                        <span className="hidden sm:inline text-white/30">•</span>

                        <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-base">
                                {packages.length > 0 ? `${packages.length}+` : "120+"}
                            </span>
                            <span>Curated Tours</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURED DESTINATIONS */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Top Destinations
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1.5">
                            Where travelers are heading
                        </h2>
                    </div>

                    <Link to="/destinations" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 group">
                        <span>View all destinations</span>
                        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {destinationLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {[1, 2, 3, 4].map((n) => (
                            <div key={n} className="h-80 rounded-2xl bg-stone-200/80 border border-stone-200/70 animate-pulse" />
                        ))}
                    </div>
                ) : featuredDestinations.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-stone-200/80 p-10 text-center text-sm text-stone-500">
                        No destinations available right now. Check back soon!
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {featuredDestinations.map((dest) => {
                            const matchingPackagesCount = packages.filter((p) => p.isActive !== false && (p.destination?._id === dest._id || p.destination === dest._id)).length;
                            const stateLabel = dest.states?.length > 0 ? dest.states.join(", ") : dest.tourType?.name || "Curated Region";

                            return (
                                <Link key={dest._id} to={`/destination/${dest._id}`} className="group relative h-80 rounded-2xl overflow-hidden shadow-sm border border-stone-200/70">
                                    <img src={dest.image || FALLBACK_DESTINATION_IMAGE} alt={dest.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-linear-to-t from-teal-950/90 via-slate-900/20 to-transparent" />

                                    <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white">
                                        {matchingPackagesCount > 0 ? `${matchingPackagesCount} ${matchingPackagesCount === 1 ? "Package" : "Packages"}` : dest.tourType?.name || "Explore"}
                                    </div>

                                    <div className="absolute bottom-4 left-4 right-4 text-white">
                                        <p className="text-xs text-amber-300 font-medium flex items-center gap-1 truncate">
                                            <MapPin size={12} className="shrink-0" />
                                            <span className="truncate">{stateLabel}</span>
                                        </p>
                                        <h3 className="text-lg font-bold mt-0.5 capitalize truncate">
                                            {dest.name}
                                        </h3>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* POPULAR PACKAGES */}
            <section className="bg-[#F6F3EE] py-16 lg:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Curated Packages
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1.5">
                                Popular tour packages
                            </h2>
                        </div>

                        <Link to="/packages" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 group">
                            <span>Browse all packages</span>
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>

                    {packageLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden animate-pulse">
                                    <div className="h-56 bg-stone-200/80" />
                                    <div className="p-5 space-y-3">
                                        <div className="h-3 w-28 bg-stone-200 rounded-full" />
                                        <div className="h-5 w-3/4 bg-stone-200 rounded-lg" />
                                        <div className="h-3.5 w-1/2 bg-stone-100 rounded-lg" />
                                        <div className="pt-5 mt-5 border-t border-stone-100 flex items-center justify-between">
                                            <div className="h-6 w-20 bg-stone-200 rounded-lg" />
                                            <div className="h-9 w-24 bg-stone-200 rounded-xl" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : popularPackages.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-stone-200/80 p-10 text-center text-sm text-stone-500">
                            No tour packages available right now. Check back soon!
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {popularPackages.map((pkg) => {
                                const hasDiscount = pkg.discountedPrice !== null && pkg.discountedPrice !== undefined && pkg.discountedPrice < pkg.price;

                                const finalPrice = hasDiscount ? pkg.discountedPrice : pkg.price;

                                const badgeLabel = pkg.tourType?.name || (pkg.isFeatured ? "Featured" : "Curated");

                                return (
                                    <div
                                        key={pkg._id}
                                        className="bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
                                    >
                                        <Link to={`/package/${pkg._id}`} className="relative h-56 overflow-hidden block bg-stone-100">
                                            <img src={pkg.images?.[0] || FALLBACK_PACKAGE_IMAGE} alt={pkg.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                            
                                            <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-teal-800 text-xs font-bold shadow-xs">
                                                <Tag size={11} />
                                                {badgeLabel}
                                            </span>
                                            {pkg.isFeatured && (
                                                <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-amber-300 text-teal-950 text-xs font-bold flex items-center gap-1 shadow-xs">
                                                    <Sparkles size={11} />
                                                    Popular
                                                </span>
                                            )}
                                        </Link>

                                        <div className="p-5 flex-1 flex flex-col">
                                            <p className="text-xs font-medium text-stone-500 flex items-center gap-1 capitalize">
                                                <MapPin size={13} className="text-teal-700 shrink-0" />
                                                <span className="truncate">
                                                    {pkg.location || pkg.destination?.name || "Curated Destination"}
                                                </span>
                                            </p>

                                            <Link
                                                to={`/package/${pkg._id}`}
                                                className="text-lg font-bold text-stone-900 mt-1.5 group-hover:text-teal-700 transition-colors line-clamp-1"
                                            >
                                                {pkg.name}
                                            </Link>

                                            <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-2">
                                                <Clock size={13} className="text-stone-400" />
                                                {pkg.duration?.days} Days / {pkg.duration?.nights} Nights
                                            </p>

                                            <div className="pt-5 mt-auto border-t border-stone-100 flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-[11px] text-stone-400 uppercase font-semibold">
                                                        Starting from
                                                    </p>
                                                    <div className="flex items-baseline gap-2">
                                                        <p className="text-lg font-bold text-teal-800">
                                                            ₹{Number(finalPrice).toLocaleString("en-IN")}
                                                        </p>
                                                        {hasDiscount && (
                                                            <span className="text-xs text-stone-400 line-through">
                                                                ₹{Number(pkg.price).toLocaleString("en-IN")}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <Link
                                                    to={`/package/${pkg._id}`}
                                                    className="px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition-colors shrink-0"
                                                >
                                                    View Details
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* WHY CHOOSE TRIPNEST */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
                        Why TripNest
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
                        Travel planned with care, not stress
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {FEATURES.map((item) => (
                        <div key={item.title} className="p-6 rounded-2xl bg-white border border-white shadow-xs hover:border-teal-600/30 transition-all">
                            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                                {item.icon}
                            </div>
                            <h3 className="text-base font-bold text-stone-900">{item.title}</h3>
                            <p className="text-sm text-stone-500 mt-2 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* EXPLORE CTA BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="relative rounded-3xl overflow-hidden bg-linear-to-r from-teal-900 via-teal-800 to-teal-700 px-6 sm:px-12 py-12 sm:py-16 text-white shadow-xl">
                    <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-amber-300/15 blur-3xl" />

                    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        <div className="max-w-xl">
                            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                                Ready When You Are
                            </p>
                            <h2 className="text-2xl sm:text-4xl font-bold mt-2 leading-tight">
                                Your next favorite memory is waiting.
                            </h2>
                            <p className="text-white/80 text-sm sm:text-base mt-3">
                                Browse our curated domestic and international packages and pick the dates that fit you best.
                            </p>
                        </div>

                        <Link
                            to="/packages"
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-teal-950 font-bold text-sm shadow-lg transition-all active:scale-[0.98] shrink-0"
                        >
                            <span>Explore Tour Packages</span>
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;