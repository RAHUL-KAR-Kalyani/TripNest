import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    Search, Plus, Pencil, Trash2, MapPin, Clock, Users, Sparkles,
    CheckCircle2, EyeOff, Package, RefreshCw, X, AlertTriangle
} from "lucide-react";
import useGetAllPackage from "../hooks/useGetAllPackage";
import SkeletonLoader from "../components/extra/SkeletonLoader";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80";

const ManagePackages = () => {
    const navigate = useNavigate();
    const { refetch } = useGetAllPackage() || {};
    const { packages = [], loading } = useSelector((store) => store.package);

    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [togglingId, setTogglingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const isSpinning = Boolean(loading) || refreshing;
    const showSkeleton = Boolean(loading) && packages.length === 0;

    useEffect(() => {
        document.title = "Manage Packages | TripNest Admin";
    }, []);

    // Refresh packages with a minimum 500ms spin so fast responses remain visible
    const handleRefresh = async () => {
        if (isSpinning) return;
        try {
            setRefreshing(true);
            await Promise.all([
                refetch?.(),
                new Promise((resolve) => setTimeout(resolve, 500)),
            ]);
        } finally {
            setRefreshing(false);
        }
    };

    // KPI Counts
    const metrics = useMemo(() => {
        let active = 0;
        let inactive = 0;
        let featured = 0;
        packages.forEach((p) => {
            if (p.isActive === false) inactive++;
            else active++;
            if (p.isFeatured) featured++;
        });
        return { total: packages.length, active, inactive, featured };
    }, [packages]);

    // Filtered List
    const filteredPackages = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return packages.filter((pkg) => {
            if (statusFilter === "Active" && pkg.isActive === false) return false;
            if (statusFilter === "Inactive" && pkg.isActive !== false) return false;
            if (statusFilter === "Featured" && !pkg.isFeatured) return false;
            if (!q) return true;

            const dest = typeof pkg.destination === "object" ? pkg.destination?.name : "";
            const type = typeof pkg.tourType === "object" ? pkg.tourType?.name : "";
            return [pkg.name, pkg.location, dest, type].some((f) => f?.toLowerCase().includes(q));
        });
    }, [packages, searchQuery, statusFilter]);

    // Quick Toggle Active / Featured
    const handleQuickToggle = async (pkg, field) => {
        try {
            setTogglingId(`${pkg._id}-${field}`);
            const nextVal = field === "isActive" ? pkg.isActive === false : !pkg.isFeatured;

            const res = await axios.patch(
                `${import.meta.env.VITE_PACKAGE_ENDPOINT}/update-package/${pkg._id}`,
                { [field]: nextVal },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res.data?.success) {
                toast.success(
                    field === "isActive"
                        ? `Package marked as ${nextVal ? "Active" : "Inactive"}`
                        : `${nextVal ? "Added to" : "Removed from"} Featured`
                );
                await refetch?.();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update package");
        } finally {
            setTogglingId(null);
        }
    };

    // Delete Package
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeleting(true);
            const res = await axios.delete(
                `${import.meta.env.VITE_PACKAGE_ENDPOINT}/delete-package/${deleteTarget._id}`,
                { withCredentials: true }
            );

            if (res.data?.success) {
                toast.success(res.data.message || "Package deleted successfully");
                setDeleteTarget(null);
                await refetch?.();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete package");
        } finally {
            setDeleting(false);
        }
    };

    const kpiCards = [
        { label: "Total Packages", value: metrics.total, Icon: Package, accent: "bg-teal-50 text-teal-700" },
        { label: "Active & Bookable", value: metrics.active, Icon: CheckCircle2, accent: "bg-emerald-50 text-emerald-700" },
        { label: "Inactive / Hidden", value: metrics.inactive, Icon: EyeOff, accent: "bg-stone-100 text-stone-600" },
        { label: "Featured Escapes", value: metrics.featured, Icon: Sparkles, accent: "bg-amber-50 text-amber-600" },
    ];

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Catalog Management
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                            Manage Tour Packages
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Edit itineraries, update pricing, toggle visibility, or remove outdated packages.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isSpinning}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer disabled:opacity-60"
                        >
                            <RefreshCw size={15} className={isSpinning ? "animate-spin text-teal-700" : ""} />
                            <span>Refresh</span>
                        </button>

                        <Link
                            to="/admin/add-package"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                        >
                            <Plus size={16} />
                            <span>Add Package</span>
                        </Link>
                    </div>
                </div>
            </section>

            <div className="w-full px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
                {/* KPI CARDS */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                    {kpiCards.map(({ label, value, Icon, accent }) => (
                        <div key={label} className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-stone-500">{label}</p>
                                <p className="text-2xl font-bold text-stone-900 mt-0.5">
                                    {showSkeleton ? <SkeletonLoader variant="line" width={42} height={26} /> : value}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* SEARCH & FILTER BAR */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative w-full md:w-80">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search package, destination, or type..."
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

                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-stone-100 border border-stone-200/80 overflow-x-auto">
                        {["All", "Active", "Inactive", "Featured"].map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusFilter(tab)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shrink-0 ${
                                    statusFilter === tab
                                        ? "bg-white text-teal-800 shadow-xs"
                                        : "text-stone-600 hover:text-stone-900"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* PACKAGES TABLE */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F6F3EE] border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                    <th className="py-3.5 px-4">Package &amp; Destination</th>
                                    <th className="py-3.5 px-4">Duration &amp; Group</th>
                                    <th className="py-3.5 px-4">Pricing</th>
                                    <th className="py-3.5 px-4">Featured</th>
                                    <th className="py-3.5 px-4">Visibility</th>
                                    <th className="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-100 text-sm">
                                {showSkeleton &&
                                    [1, 2, 3, 4].map((n) => (
                                        <tr key={n}>
                                            <td colSpan={6} className="p-4">
                                                <SkeletonLoader variant="line" height={48} borderRadius={12} />
                                            </td>
                                        </tr>
                                    ))}

                                {!showSkeleton && filteredPackages.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-stone-500 text-sm">
                                            No packages match the current filters.
                                        </td>
                                    </tr>
                                )}

                                {!showSkeleton &&
                                    filteredPackages.map((pkg) => {
                                        const hasDiscount =
                                            pkg.discountedPrice !== null &&
                                            pkg.discountedPrice !== undefined &&
                                            pkg.discountedPrice < pkg.price;

                                        return (
                                            <tr key={pkg._id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                                                {/* Package Info */}
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3 min-w-60">
                                                        <img
                                                            src={pkg.images?.[0] || FALLBACK_IMAGE}
                                                            alt={pkg.name}
                                                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200/70"
                                                        />
                                                        <div className="min-w-0">
                                                            <Link
                                                                to={`/package/${pkg._id}`}
                                                                className="font-bold text-stone-900 hover:text-teal-700 truncate block capitalize"
                                                            >
                                                                {pkg.name}
                                                            </Link>
                                                            <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5">
                                                                {(pkg.location || pkg.destination?.name) && (
                                                                    <span className="inline-flex items-center gap-1 capitalize truncate">
                                                                        <MapPin size={11} className="text-teal-700" />
                                                                        {pkg.location || pkg.destination?.name}
                                                                    </span>
                                                                )}
                                                                {pkg.tourType?.name && (
                                                                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[10px] font-bold">
                                                                        {pkg.tourType.name}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Duration & Group */}
                                                <td className="py-4 px-4 whitespace-nowrap text-xs">
                                                    <p className="font-semibold text-stone-800 flex items-center gap-1.5">
                                                        <Clock size={13} className="text-teal-700" />
                                                        {pkg.duration?.days}D / {pkg.duration?.nights}N
                                                    </p>
                                                    <p className="text-stone-500 flex items-center gap-1.5 mt-1">
                                                        <Users size={13} className="text-teal-700" />
                                                        Max {pkg.maxGroupSize || 10} Pax
                                                    </p>
                                                </td>

                                                {/* Pricing */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <p className="font-bold text-teal-800">
                                                        ₹{Number(hasDiscount ? pkg.discountedPrice : pkg.price).toLocaleString("en-IN")}
                                                    </p>
                                                    {hasDiscount && (
                                                        <p className="text-xs text-stone-400 line-through">
                                                            ₹{Number(pkg.price).toLocaleString("en-IN")}
                                                        </p>
                                                    )}
                                                </td>

                                                {/* Featured Toggle */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        disabled={togglingId === `${pkg._id}-isFeatured`}
                                                        onClick={() => handleQuickToggle(pkg, "isFeatured")}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                                                            pkg.isFeatured
                                                                ? "bg-amber-100 text-amber-900 border-amber-300"
                                                                : "bg-stone-50 text-stone-500 border-stone-200 hover:border-amber-300"
                                                        }`}
                                                    >
                                                        <Sparkles size={12} />
                                                        <span>{pkg.isFeatured ? "Featured" : "Standard"}</span>
                                                    </button>
                                                </td>

                                                {/* Active Toggle */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        disabled={togglingId === `${pkg._id}-isActive`}
                                                        onClick={() => handleQuickToggle(pkg, "isActive")}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                                                            pkg.isActive !== false
                                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                : "bg-rose-50 text-rose-700 border-rose-200"
                                                        }`}
                                                    >
                                                        {pkg.isActive !== false ? "Active" : "Inactive"}
                                                    </button>
                                                </td>

                                                {/* Edit & Delete Actions */}
                                                <td className="py-4 px-4 whitespace-nowrap text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/admin/edit-package/${pkg._id}`)}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                                                        >
                                                            <Pencil size={13} />
                                                            <span>Edit</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(pkg)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition cursor-pointer"
                                                        >
                                                            <Trash2 size={13} />
                                                            <span>Delete</span>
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

            {/* DELETE CONFIRMATION MODAL */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-stone-200 max-w-md w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                                    <AlertTriangle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-stone-900">Delete Package</h3>
                                    <p className="text-xs text-stone-500">This action cannot be undone</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteTarget(null)}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-sm text-stone-600 leading-relaxed">
                            Are you sure you want to permanently delete{" "}
                            <span className="font-semibold text-stone-900">{deleteTarget.name}</span>? If existing bookings reference this package, consider marking it <span className="font-semibold">Inactive</span> instead.
                        </p>

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteTarget(null)}
                                className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleConfirmDelete}
                                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-60 cursor-pointer"
                            >
                                {deleting ? "Deleting..." : "Confirm Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagePackages;