import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    Compass, Search, Plus, Pencil, Trash2, X, RefreshCw,
    Layers, CheckCircle2, EyeOff, Package, MapPin, Image as ImageIcon, FileText, Tag
} from "lucide-react";
import useGetAllTourType from "../hooks/useGetAllTourType";
import useGetAllPackage from "../hooks/useGetAllPackage";
import useGetAllDestination from "../hooks/useGetAllDestination";

const INPUT_CLS = "w-full h-11 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";

const TourType = () => {
    const { refetch: refetchTourTypes } = useGetAllTourType() || {};
    const { refetch: refetchPackages } = useGetAllPackage() || {};
    const { refetch: refetchDestinations } = useGetAllDestination() || {};

    const tourTypeSlice = useSelector((store) => store?.tourType);
    const tourTypes = tourTypeSlice?.tourTypes || [];
    const loading = Boolean(tourTypeSlice?.loading);
    const packages = useSelector((store) => store?.package?.packages) || [];
    const destinations = useSelector((store) => store?.destination?.destinations) || [];

    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [brokenImgs, setBrokenImgs] = useState({});

    // Edit Modal State
    const [editingItem, setEditingItem] = useState(null);
    const [editForm, setEditForm] = useState({ name: "", description: "", image: "", isActive: true });
    const [editImgError, setEditImgError] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        document.title = "All Tour Types | TripNest Admin";
    }, []);

    const handleRefresh = async () => {
        if (!refetchTourTypes) {
            toast.error("Hook refetch is not available");
            return;
        }
        try {
            setRefreshing(true);
            await Promise.all([
                refetchTourTypes(),
                refetchPackages?.(),
                refetchDestinations?.(),
            ]);
            toast.success("Tour types refreshed");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to refresh tour types");
        } finally {
            setRefreshing(false);
        }
    };

    // Map tourTypeId -> usage counts across packages & destinations
    const usageByType = useMemo(() => {
        const counts = new Map();
        const addCount = (id, key) => {
            if (!id) return;
            const prev = counts.get(id) || { packages: 0, destinations: 0 };
            counts.set(id, { ...prev, [key]: prev[key] + 1 });
        };

        packages.forEach((p) => addCount(typeof p?.tourType === "object" ? p?.tourType?._id : p?.tourType, "packages"));
        destinations.forEach((d) => addCount(typeof d?.tourType === "object" ? d?.tourType?._id : d?.tourType, "destinations"));
        return counts;
    }, [packages, destinations]);

    // Summary KPIs
    const stats = useMemo(() => {
        let active = 0;
        let inUse = 0;
        tourTypes.forEach((tt) => {
            if (tt?.isActive !== false) active++;
            const u = usageByType.get(tt?._id);
            if ((u?.packages || 0) + (u?.destinations || 0) > 0) inUse++;
        });
        return {
            total: tourTypes.length,
            active,
            inactive: Math.max(0, tourTypes.length - active),
            inUse,
        };
    }, [tourTypes, usageByType]);

    // Filtered List
    const filteredTourTypes = useMemo(() => {
        return tourTypes.filter((tt) => {
            const isActive = tt?.isActive !== false;
            if (statusFilter === "Active" && !isActive) return false;
            if (statusFilter === "Inactive" && isActive) return false;
            if (!searchQuery.trim()) return true;

            const q = searchQuery.toLowerCase();
            return (
                tt?.name?.toLowerCase()?.includes(q) ||
                tt?.description?.toLowerCase()?.includes(q)
            );
        });
    }, [tourTypes, statusFilter, searchQuery]);

    const openEditModal = (tt) => {
        setEditingItem(tt);
        setEditImgError(false);
        setEditForm({
            name: tt?.name || "",
            description: tt?.description || "",
            image: tt?.image || "",
            isActive: tt?.isActive !== false,
        });
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        const name = editForm.name.trim();
        const description = editForm.description.trim();
        const image = editForm.image.trim();

        if (name.length < 2) return toast.error("Tour type name must be at least 2 characters");
        if (tourTypes.some((tt) => tt?._id !== editingItem?._id && tt?.name?.trim()?.toLowerCase() === name.toLowerCase())) {
            return toast.error("Tour type name already exists");
        }
        if (description.length < 10) return toast.error("Description must be at least 10 characters");
        if (!image) return toast.error("Image URL is required");

        try {
            setSaving(true);
            const res = await axios.put(
                `${import.meta.env.VITE_TOUR_TYPE_ENDPOINT}/update-tour-type/${editingItem._id}`,
                { name, description, image, isActive: Boolean(editForm.isActive) },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );
            if (res?.data?.success) {
                toast.success(res.data.message || "Tour type updated successfully");
                setBrokenImgs((prev) => ({ ...prev, [editingItem._id]: false }));
                await refetchTourTypes?.();
                setEditingItem(null);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update tour type");
        } finally {
            setSaving(false);
        }
    };

    const handleQuickToggleStatus = async (tt) => {
        try {
            const nextStatus = tt?.isActive === false;
            const res = await axios.put(
                `${import.meta.env.VITE_TOUR_TYPE_ENDPOINT}/update-tour-type/${tt._id}`,
                { isActive: nextStatus },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );
            if (res?.data?.success) {
                toast.success(`"${tt.name}" marked as ${nextStatus ? "Active" : "Inactive"}`);
                await refetchTourTypes?.();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Status update failed");
        }
    };

    const handleDelete = async (tt) => {
        const pkgCount = usageByType.get(tt?._id)?.packages || 0;
        if (pkgCount > 0) {
            return toast.error(`Cannot delete: ${pkgCount} ${pkgCount === 1 ? "package is" : "packages are"} using this tour type`);
        }
        if (!window.confirm(`Delete tour type "${tt?.name}"?`)) return;

        try {
            const res = await axios.delete(
                `${import.meta.env.VITE_TOUR_TYPE_ENDPOINT}/delete-tour-type/${tt._id}`,
                { withCredentials: true }
            );
            if (res?.data?.success) {
                toast.success(res.data.message || "Tour type deleted");
                await refetchTourTypes?.();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to delete tour type");
        }
    };

    const isBusy = loading || refreshing;

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Catalog Categories
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">All Tour Types</h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Manage travel categories used to organize destinations and tour packages.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isBusy}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition disabled:opacity-60 cursor-pointer"
                        >
                            <RefreshCw size={15} className={isBusy ? "animate-spin text-teal-700" : ""} />
                            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
                        </button>

                        <Link
                            to="/admin/add-tour-type"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                        >
                            <Plus size={16} />
                            <span>Add Tour Type</span>
                        </Link>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
                {/* KPI CARDS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {[
                        { label: "Total Categories", value: stats.total, iconBg: "bg-teal-50 text-teal-700", Icon: Layers },
                        { label: "Active", value: stats.active, iconBg: "bg-emerald-50 text-emerald-700", Icon: CheckCircle2 },
                        { label: "Inactive", value: stats.inactive, iconBg: "bg-stone-100 text-stone-600", Icon: EyeOff },
                        { label: "Linked in Catalog", value: stats.inUse, iconBg: "bg-amber-50 text-amber-600", Icon: Compass },
                    ].map(({ label, value, iconBg, Icon }) => (
                        <div key={label} className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-stone-500">{label}</p>
                                <p className="text-2xl font-bold text-stone-900 mt-0.5">{loading ? "—" : value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* SEARCH & FILTER BAR */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="relative w-full sm:w-80">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search tour type name or description..."
                            className="w-full h-10 pl-10 pr-8 rounded-xl border border-stone-200 bg-stone-50/70 text-sm outline-none focus:border-teal-600 focus:bg-white"
                        />
                        {searchQuery && (
                            <button type="button" onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer">
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {["All", "Active", "Inactive"].map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusFilter(tab)}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                                    statusFilter === tab
                                        ? "bg-teal-700 text-white shadow-xs"
                                        : "bg-[#FAF8F5] text-stone-600 hover:bg-teal-50"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* TOUR TYPES GRID */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-72 rounded-3xl bg-white border border-stone-200/80 animate-pulse" />
                        ))}
                    </div>
                ) : filteredTourTypes.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center space-y-3">
                        <Compass size={30} className="mx-auto text-teal-700/60" />
                        <h3 className="text-lg font-bold text-stone-900">No tour types found</h3>
                        <p className="text-sm text-stone-500">
                            {tourTypes.length === 0
                                ? "Create your first travel category to organize your packages."
                                : "No tour types match your current search or filter."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredTourTypes.map((tt) => {
                            const isActive = tt?.isActive !== false;
                            const usage = usageByType.get(tt?._id) || { packages: 0, destinations: 0 };

                            return (
                                <div key={tt._id} className="bg-white rounded-3xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group">
                                    <div>
                                        {/* Cover Image */}
                                        <div className="relative h-44 bg-stone-200 overflow-hidden flex items-center justify-center">
                                            {tt?.image && !brokenImgs[tt._id] ? (
                                                <img
                                                    src={tt.image}
                                                    alt={tt.name}
                                                    onError={() => setBrokenImgs((prev) => ({ ...prev, [tt._id]: true }))}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <Compass size={30} className="text-teal-700/40" />
                                            )}
                                            <div className="absolute inset-0 bg-linear-to-t from-teal-950/85 via-slate-950/20 to-transparent pointer-events-none" />

                                            <button
                                                type="button"
                                                onClick={() => handleQuickToggleStatus(tt)}
                                                title="Click to toggle status"
                                                className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-xs cursor-pointer transition ${
                                                    isActive
                                                        ? "bg-emerald-500/90 text-white border-emerald-400"
                                                        : "bg-stone-800/85 text-stone-200 border-stone-600"
                                                }`}
                                            >
                                                {isActive ? "Active" : "Inactive"}
                                            </button>

                                            <h2 className="absolute bottom-3.5 left-4 right-4 text-lg font-bold text-white truncate">
                                                {tt.name}
                                            </h2>
                                        </div>

                                        {/* Description & Usage */}
                                        <div className="p-5 space-y-3">
                                            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-2">
                                                {tt.description}
                                            </p>

                                            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F3EE] text-stone-700">
                                                    <Package size={12} className="text-teal-700" />
                                                    {usage.packages} {usage.packages === 1 ? "Package" : "Packages"}
                                                </span>
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F3EE] text-stone-700">
                                                    <MapPin size={12} className="text-teal-700" />
                                                    {usage.destinations} {usage.destinations === 1 ? "Destination" : "Destinations"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Actions */}
                                    <div className="px-5 py-3.5 bg-[#FAF8F5] border-t border-stone-200/70 flex items-center justify-between gap-2">
                                        <span className="text-[11px] text-stone-400">
                                            {tt?.createdAt ? new Date(tt.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                        </span>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(tt)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                                            >
                                                <Pencil size={13} />
                                                <span>Edit</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(tt)}
                                                aria-label="Delete tour type"
                                                className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition cursor-pointer"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* EDIT TOUR TYPE MODAL */}
            {editingItem && (
                <div onClick={() => !saving && setEditingItem(null)} className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full shadow-2xl overflow-hidden my-auto">
                        <div className="px-6 py-5 bg-[#F6F3EE] border-b border-stone-200/80 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-stone-900">Edit Tour Type</h2>
                            <button type="button" onClick={() => !saving && setEditingItem(null)} className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-white cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">Category Name *</label>
                                <div className="relative">
                                    <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                                    <input
                                        type="text"
                                        required
                                        minLength={2}
                                        value={editForm.name}
                                        onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                                        className={`${INPUT_CLS} pl-10`}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">Cover Image URL *</label>
                                <div className="relative">
                                    <ImageIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                                    <input
                                        type="url"
                                        required
                                        value={editForm.image}
                                        onChange={(e) => { setEditImgError(false); setEditForm((p) => ({ ...p, image: e.target.value })); }}
                                        className={`${INPUT_CLS} pl-10`}
                                    />
                                </div>
                                {editForm.image.trim() && !editImgError && (
                                    <img
                                        src={editForm.image.trim()}
                                        alt="Preview"
                                        onError={() => setEditImgError(true)}
                                        className="mt-2.5 h-28 w-full object-cover rounded-xl border border-stone-200"
                                    />
                                )}
                            </div>

                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5 flex items-center gap-1">
                                    <FileText size={13} className="text-teal-700" />
                                    <span>Description *</span>
                                </label>
                                <textarea
                                    rows={3}
                                    required
                                    minLength={10}
                                    value={editForm.description}
                                    onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                                    className="w-full p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-sm outline-none focus:border-teal-600 focus:bg-white resize-none"
                                />
                            </div>

                            <label className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-between gap-3 cursor-pointer">
                                <div>
                                    <p className="text-sm font-bold text-stone-900">Active Category</p>
                                    <p className="text-xs text-stone-500">Allow linking to destinations and packages</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={Boolean(editForm.isActive)}
                                    onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-stone-300 rounded-full relative shrink-0 peer-checked:bg-teal-700 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                            </label>

                            <div className="pt-3 border-t border-stone-100 flex justify-end gap-2.5">
                                <button type="button" disabled={saving} onClick={() => setEditingItem(null)} className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-sm disabled:opacity-60 cursor-pointer">
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TourType;