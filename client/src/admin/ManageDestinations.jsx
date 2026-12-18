import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    Search, Plus, Pencil, Trash2, MapPin, CheckCircle2, EyeOff,
    Compass, RefreshCw, X, AlertTriangle, Tag, Package
} from "lucide-react";
import useGetAllDestination from "../hooks/useGetAllDestination";
import useGetAllPackage from "../hooks/useGetAllPackage";
import SkeletonLoader from "../components/extra/SkeletonLoader";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80";

const ManageDestinations = () => {
    const navigate = useNavigate();
    const { refetch: refetchDestinations } = useGetAllDestination() || {};
    const { refetch: refetchPackages } = useGetAllPackage() || {};

    const { destinations = [], loading } = useSelector((store) => store.destination);
    const packages = useSelector((store) => store?.package?.packages) || [];

    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [togglingId, setTogglingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const isSpinning = Boolean(loading) || refreshing;

    useEffect(() => {
        document.title = "Manage Destinations | TripNest Admin";
    }, []);

    // Refresh destinations and linked packages with guaranteed spin visibility
    const handleRefresh = async () => {
        if (isSpinning) return;
        try {
            setRefreshing(true);
            await Promise.all([
                refetchDestinations?.(),
                refetchPackages?.(),
                new Promise((resolve) => setTimeout(resolve, 350)),
            ]);
        } finally {
            setRefreshing(false);
        }
    };

    // Count linked packages per destination ID
    const packageCountMap = useMemo(() => {
        const map = new Map();
        packages.forEach((pkg) => {
            const destId = typeof pkg?.destination === "object" ? pkg?.destination?._id : pkg?.destination;
            if (destId) map.set(destId, (map.get(destId) || 0) + 1);
        });
        return map;
    }, [packages]);

    // KPI Metrics
    const metrics = useMemo(() => {
        let active = 0;
        let inactive = 0;
        let withPackages = 0;

        destinations.forEach((d) => {
            if (d?.isActive === false) inactive++;
            else active++;
            if ((packageCountMap.get(d?._id) || 0) > 0) withPackages++;
        });

        return { total: destinations.length, active, inactive, withPackages };
    }, [destinations, packageCountMap]);

    // Filtered List
    const filteredDestinations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return destinations.filter((dest) => {
            if (statusFilter === "Active" && dest?.isActive === false) return false;
            if (statusFilter === "Inactive" && dest?.isActive !== false) return false;
            if (!q) return true;

            const tourTypeName = typeof dest?.tourType === "object" ? dest?.tourType?.name : "";
            const inStates = Array.isArray(dest?.states) && dest.states.some((st) => st?.toLowerCase().includes(q));

            return (
                inStates ||
                [dest?.name, dest?.description, tourTypeName].some((f) => f?.toLowerCase().includes(q))
            );
        });
    }, [destinations, searchQuery, statusFilter]);

    // Quick Toggle Visibility (isActive)
    const handleToggleActive = async (dest) => {
        try {
            setTogglingId(dest._id);
            const nextActive = dest.isActive === false;

            const res = await axios.patch(
                `${import.meta.env.VITE_DESTINATION_ENDPOINT}/update-destination/${dest._id}`,
                { isActive: nextActive },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res.data?.success) {
                toast.success(`Destination marked as ${nextActive ? "Active" : "Inactive"}`);
                await refetchDestinations?.();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update destination");
        } finally {
            setTogglingId(null);
        }
    };

    // Delete Destination
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeleting(true);
            const res = await axios.delete(
                `${import.meta.env.VITE_DESTINATION_ENDPOINT}/delete-destination/${deleteTarget._id}`,
                { withCredentials: true }
            );

            if (res.data?.success) {
                toast.success(res.data.message || "Destination deleted successfully");
                setDeleteTarget(null);
                await refetchDestinations?.();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete destination");
        } finally {
            setDeleting(false);
        }
    };

    const kpiCards = [
        { label: "Total Destinations", value: metrics.total, Icon: Compass, accent: "bg-teal-50 text-teal-700" },
        { label: "Active & Visible", value: metrics.active, Icon: CheckCircle2, accent: "bg-emerald-50 text-emerald-700" },
        { label: "Inactive / Hidden", value: metrics.inactive, Icon: EyeOff, accent: "bg-stone-100 text-stone-600" },
        { label: "With Tour Packages", value: metrics.withPackages, Icon: Package, accent: "bg-amber-50 text-amber-600" },
    ];

    const deleteTargetPkgCount = deleteTarget ? packageCountMap.get(deleteTarget._id) || 0 : 0;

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
                            Manage Destinations
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Edit regions, update cover imagery, toggle visibility, or remove unused destinations.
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
                            to="/admin/add-destination"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                        >
                            <Plus size={16} />
                            <span>Add Destination</span>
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
                                    {loading ? <SkeletonLoader variant="line" width={42} height={26} /> : value}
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
                            placeholder="Search destination, state, or tour type..."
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
                        {["All", "Active", "Inactive"].map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusFilter(tab)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shrink-0 ${statusFilter === tab
                                        ? "bg-white text-teal-800 shadow-xs"
                                        : "text-stone-600 hover:text-stone-900"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* DESTINATIONS TABLE */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F6F3EE] border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                    <th className="py-3.5 px-4">Destination</th>
                                    <th className="py-3.5 px-4">States / Regions</th>
                                    <th className="py-3.5 px-4">Tour Type</th>
                                    <th className="py-3.5 px-4">Linked Packages</th>
                                    <th className="py-3.5 px-4">Visibility</th>
                                    <th className="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-100 text-sm">
                                {loading &&
                                    [1, 2, 3, 4].map((n) => (
                                        <tr key={n}>
                                            <td colSpan={6} className="p-4">
                                                <SkeletonLoader variant="line" height={48} borderRadius={12} />
                                            </td>
                                        </tr>
                                    ))}

                                {!loading && filteredDestinations.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-stone-500 text-sm">
                                            No destinations match the current filters.
                                        </td>
                                    </tr>
                                )}

                                {!loading &&
                                    filteredDestinations.map((dest) => {
                                        const pkgCount = packageCountMap.get(dest._id) || 0;
                                        const states = Array.isArray(dest.states) ? dest.states : [];
                                        const tourTypeName =
                                            typeof dest.tourType === "object" ? dest.tourType?.name : null;

                                        return (
                                            <tr key={dest._id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                                                {/* Destination Name & Image */}
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3 min-w-60 max-w-sm">
                                                        <img
                                                            src={dest.image || FALLBACK_IMAGE}
                                                            alt={dest.name}
                                                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200/70"
                                                        />
                                                        <div className="min-w-0">
                                                            <Link
                                                                to={`/destination/${dest._id}`}
                                                                className="font-bold text-stone-900 hover:text-teal-700 truncate block capitalize"
                                                            >
                                                                {dest.name}
                                                            </Link>
                                                            <p className="text-xs text-stone-400 truncate mt-0.5">
                                                                {dest.description || "No description"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* States / Regions */}
                                                <td className="py-4 px-4">
                                                    {states.length > 0 ? (
                                                        <div className="flex flex-wrap items-center gap-1.5 max-w-56">
                                                            {states.slice(0, 2).map((st) => (
                                                                <span
                                                                    key={st}
                                                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F6F3EE] text-stone-700 border border-stone-200/80 text-xs font-medium capitalize"
                                                                >
                                                                    <MapPin size={10} className="text-teal-700" />
                                                                    {st}
                                                                </span>
                                                            ))}
                                                            {states.length > 2 && (
                                                                <span className="text-[11px] font-semibold text-teal-700">
                                                                    +{states.length - 2} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-stone-400">—</span>
                                                    )}
                                                </td>

                                                {/* Tour Type */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    {tourTypeName ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80 text-xs font-bold">
                                                            <Tag size={11} />
                                                            {tourTypeName}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-stone-400">General</span>
                                                    )}
                                                </td>

                                                {/* Linked Packages Count */}
                                                <td className="py-4 px-4 whitespace-nowrap text-xs">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold ${pkgCount > 0
                                                                ? "bg-amber-50 text-amber-900 border border-amber-200"
                                                                : "bg-stone-50 text-stone-500 border border-stone-200/80"
                                                            }`}
                                                    >
                                                        <Package size={12} className="text-teal-700" />
                                                        {pkgCount} {pkgCount === 1 ? "Package" : "Packages"}
                                                    </span>
                                                </td>

                                                {/* Active Visibility Toggle */}
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        disabled={togglingId === dest._id}
                                                        onClick={() => handleToggleActive(dest)}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold transition cursor-pointer disabled:opacity-50 ${dest.isActive !== false
                                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                : "bg-rose-50 text-rose-700 border-rose-200"
                                                            }`}
                                                    >
                                                        {dest.isActive !== false ? "Active" : "Inactive"}
                                                    </button>
                                                </td>

                                                {/* Edit & Delete Actions */}
                                                <td className="py-4 px-4 whitespace-nowrap text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/admin/edit-destination/${dest._id}`)}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                                                        >
                                                            <Pencil size={13} />
                                                            <span>Edit</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(dest)}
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
                                    <h3 className="text-lg font-bold text-stone-900">Delete Destination</h3>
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

                        {deleteTargetPkgCount > 0 ? (
                            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                                <p className="font-bold">
                                    Cannot delete: {deleteTargetPkgCount}{" "}
                                    {deleteTargetPkgCount === 1 ? "package is" : "packages are"} linked to{" "}
                                    <span className="capitalize">{deleteTarget.name}</span>.
                                </p>
                                <p className="text-amber-800">
                                    Reassign or delete those packages first, or mark this destination as Inactive instead.
                                </p>
                            </div>
                        ) : (
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Are you sure you want to permanently delete{" "}
                                <span className="font-semibold text-stone-900 capitalize">{deleteTarget.name}</span>?
                            </p>
                        )}

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteTarget(null)}
                                className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>

                            {deleteTargetPkgCount > 0 && deleteTarget.isActive !== false ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const target = deleteTarget;
                                        setDeleteTarget(null);
                                        handleToggleActive(target);
                                    }}
                                    className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
                                >
                                    Mark as Inactive
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={deleting || deleteTargetPkgCount > 0}
                                    onClick={handleConfirmDelete}
                                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
                                >
                                    {deleting ? "Deleting..." : "Confirm Delete"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageDestinations;