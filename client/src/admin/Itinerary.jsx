import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    CalendarDays, Search, Plus, Eye, Pencil, Trash2, X, RefreshCw,
    Hotel, Utensils, Compass, Layers, CheckCircle2, Package
} from "lucide-react";
import useGetAllItinerary from "../hooks/useGetAllItinerary";
import useGetAllPackage from "../hooks/useGetAllPackage";

const MEALS = ["Breakfast", "Lunch", "Evening Snacks", "Dinner"];
const INPUT_CLS = "w-full h-10 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";

const makeDay = (day = 1, src = {}) => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    day,
    title: src.title || "",
    description: src.description || "",
    activities: Array.isArray(src.activities) ? [...src.activities] : [],
    meals: Array.isArray(src.meals) ? [...src.meals] : [],
    accommodation: src.accommodation || "",
    activityInput: "",
});

const resequence = (list) => list.map((item, idx) => ({ ...item, day: idx + 1 }));

const Itinerary = () => {
    const { refetch: refetchItineraries } = useGetAllItinerary() || {};
    const { refetch: refetchPackages } = useGetAllPackage() || {};

    const itinerarySlice = useSelector((store) => store?.itinerary);
    const itineraries = itinerarySlice?.itineraries || itinerarySlice?.itinerary || [];
    const loading = Boolean(itinerarySlice?.loading);
    const packages = useSelector((store) => store?.package?.packages) || [];

    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [viewingItem, setViewingItem] = useState(null);

    // Edit Modal State
    const [editingItem, setEditingItem] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDays, setEditDays] = useState([]);
    const [saving, setSaving] = useState(false);

    const isSpinning = loading || refreshing;
    const showSkeleton = loading && (!Array.isArray(itineraries) || itineraries.length === 0);

    useEffect(() => {
        document.title = "All Itineraries | TripNest Admin";
    }, []);

    // Refresh itineraries & assigned packages with a minimum 500ms spin
    const handleRefresh = async () => {
        if (isSpinning) return;
        try {
            setRefreshing(true);
            await Promise.all([
                refetchItineraries?.(),
                refetchPackages?.(),
                new Promise((resolve) => setTimeout(resolve, 500)),
            ]);
        } finally {
            setRefreshing(false);
        }
    };

    // Map itineraryId -> assigned Package (O(P) lookup)
    const packageByItinerary = useMemo(() => {
        const map = new Map();
        packages.forEach((pkg) => {
            const itId = typeof pkg?.itinerary === "object" ? pkg?.itinerary?._id : pkg?.itinerary;
            if (itId) map.set(itId, pkg);
        });
        return map;
    }, [packages]);

    // Summary Metrics
    const stats = useMemo(() => {
        const list = Array.isArray(itineraries) ? itineraries : [];
        let assigned = 0;
        let totalDays = 0;
        list.forEach((it) => {
            if (packageByItinerary.has(it?._id)) assigned++;
            totalDays += Array.isArray(it?.days) ? it.days.length : 0;
        });
        return {
            total: list.length,
            assigned,
            unassigned: Math.max(0, list.length - assigned),
            totalDays,
        };
    }, [itineraries, packageByItinerary]);

    // Filtered List
    const filteredItineraries = useMemo(() => {
        const list = Array.isArray(itineraries) ? itineraries : [];
        return list.filter((it) => {
            const isAssigned = packageByItinerary.has(it?._id);
            if (statusFilter === "Assigned" && !isAssigned) return false;
            if (statusFilter === "Unassigned" && isAssigned) return false;
            if (!searchQuery.trim()) return true;

            const q = searchQuery.toLowerCase();
            const inTitle = it?.title?.toLowerCase()?.includes(q);
            const inDays = Array.isArray(it?.days) && it.days.some(
                (d) =>
                    d?.title?.toLowerCase()?.includes(q) ||
                    d?.accommodation?.toLowerCase()?.includes(q) ||
                    d?.activities?.some((a) => a.toLowerCase().includes(q))
            );
            return inTitle || inDays;
        });
    }, [itineraries, packageByItinerary, statusFilter, searchQuery]);

    // Edit Modal Handlers
    const openEditModal = (it) => {
        const sorted = [...(it?.days || [])].sort((a, b) => (a?.day || 0) - (b?.day || 0));
        setEditingItem(it);
        setEditTitle(it?.title || "");
        setEditDays(sorted.length > 0 ? sorted.map((d, i) => makeDay(i + 1, d)) : [makeDay(1)]);
    };

    const updateEditDay = (idx, patch) =>
        setEditDays((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch, day: i + 1 } : d)));

    const addEditDay = () => setEditDays((prev) => resequence([...prev, makeDay(prev.length + 1)]));

    const removeEditDay = (idx) => {
        if (editDays.length > 1) setEditDays((prev) => resequence(prev.filter((_, i) => i !== idx)));
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        const trimmedTitle = editTitle.trim();
        if (trimmedTitle.length < 2) return toast.error("Itinerary title must be at least 2 characters");

        const duplicate = itineraries.some(
            (it) => it?._id !== editingItem?._id && it?.title?.trim()?.toLowerCase() === trimmedTitle.toLowerCase()
        );
        if (duplicate) return toast.error("An itinerary with this title already exists");

        const cleanedDays = editDays.map((d, idx) => {
            const pending = d?.activityInput?.trim();
            const activities = pending && !d.activities.some((a) => a.toLowerCase() === pending.toLowerCase())
                ? [...d.activities, pending]
                : d.activities;
            return {
                day: idx + 1,
                title: d.title.trim(),
                description: d.description.trim(),
                activities,
                meals: d.meals,
                accommodation: d.accommodation.trim(),
            };
        });

        for (const d of cleanedDays) {
            if (d.title.length < 2) return toast.error(`Day ${d.day}: Heading must be at least 2 characters`);
            if (d.description.length < 10) return toast.error(`Day ${d.day}: Description must be at least 10 characters`);
        }

        try {
            setSaving(true);
            const res = await axios.put(
                `${import.meta.env.VITE_ITINERARY_ENDPOINT}/update-itinerary/${editingItem._id}`,
                { title: trimmedTitle, days: cleanedDays },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );
            if (res?.data?.success) {
                toast.success(res.data.message || "Itinerary updated successfully");
                await refetchItineraries?.();
                setEditingItem(null);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update itinerary");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (it) => {
        if (packageByItinerary.has(it?._id)) {
            return toast.error("Cannot delete: this itinerary is assigned to a tour package");
        }
        if (!window.confirm(`Delete itinerary "${it?.title}"?`)) return;

        try {
            const res = await axios.delete(
                `${import.meta.env.VITE_ITINERARY_ENDPOINT}/delete-itinerary/${it._id}`,
                { withCredentials: true }
            );
            if (res?.data?.success) {
                toast.success(res.data.message || "Itinerary deleted");
                if (viewingItem?._id === it._id) setViewingItem(null);
                await refetchItineraries?.();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to delete itinerary");
        }
    };

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Trip Schedules
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">All Itineraries</h1>
                        <p className="text-sm text-stone-500 mt-1">
                            View, edit, and organize day-by-day travel schedules across your packages.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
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
                            to="/admin/add-itinerary"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                        >
                            <Plus size={16} />
                            <span>Create Itinerary</span>
                        </Link>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
                {/* KPI CARDS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {[
                        { label: "Total Itineraries", value: stats.total, iconBg: "bg-teal-50 text-teal-700", Icon: Layers },
                        { label: "Assigned to Packages", value: stats.assigned, iconBg: "bg-emerald-50 text-emerald-700", Icon: Package },
                        { label: "Unassigned / Ready", value: stats.unassigned, iconBg: "bg-amber-50 text-amber-600", Icon: CheckCircle2 },
                        { label: "Total Planned Days", value: stats.totalDays, iconBg: "bg-indigo-50 text-indigo-600", Icon: CalendarDays },
                    ].map(({ label, value, iconBg, Icon }) => (
                        <div key={label} className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-stone-500">{label}</p>
                                <p className="text-2xl font-bold text-stone-900 mt-0.5">{showSkeleton ? "—" : value}</p>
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
                            placeholder="Search title, day heading, activity..."
                            className="w-full h-10 pl-10 pr-8 rounded-xl border border-stone-200 bg-stone-50/70 text-sm outline-none focus:border-teal-600 focus:bg-white"
                        />
                        {searchQuery && (
                            <button type="button" onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer">
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {["All", "Assigned", "Unassigned"].map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setStatusFilter(tab)}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${statusFilter === tab
                                        ? "bg-teal-700 text-white shadow-xs"
                                        : "bg-[#FAF8F5] text-stone-600 hover:bg-teal-50"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ITINERARIES GRID */}
                {showSkeleton ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-64 rounded-3xl bg-white border border-stone-200/80 animate-pulse" />
                        ))}
                    </div>
                ) : filteredItineraries.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center space-y-3">
                        <CalendarDays size={30} className="mx-auto text-teal-700/60" />
                        <h3 className="text-lg font-bold text-stone-900">No itineraries found</h3>
                        <p className="text-sm text-stone-500">
                            {itineraries.length === 0
                                ? "Create your first day-by-day travel schedule to attach to a package."
                                : "No itineraries match your current search or filter."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItineraries.map((it) => {
                            const sortedDays = [...(it?.days || [])].sort((a, b) => (a?.day || 0) - (b?.day || 0));
                            const linkedPkg = packageByItinerary.get(it?._id);

                            return (
                                <div key={it._id} className="bg-white rounded-3xl border border-stone-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
                                    <div className="p-6 space-y-4">
                                        {/* Top Badges */}
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="px-3 py-1 rounded-full bg-teal-700 text-amber-300 text-xs font-bold">
                                                {sortedDays.length} {sortedDays.length === 1 ? "Day" : "Days"}
                                            </span>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border truncate max-w-44 ${linkedPkg
                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                    : "bg-amber-50 text-amber-800 border-amber-200"
                                                }`}>
                                                {linkedPkg ? `Used: ${linkedPkg.name}` : "Unassigned"}
                                            </span>
                                        </div>

                                        {/* Title */}
                                        <div>
                                            <h2 className="text-lg font-bold text-stone-900 line-clamp-1">{it.title}</h2>
                                            <p className="text-[11px] text-stone-400 mt-0.5">
                                                Created {it?.createdAt ? new Date(it.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                            </p>
                                        </div>

                                        {/* Day Headings Preview */}
                                        <div className="space-y-2 pt-1 border-t border-stone-100">
                                            {sortedDays.slice(0, 3).map((d, idx) => (
                                                <div key={d._id || idx} className="flex items-center gap-2 text-xs">
                                                    <span className="font-bold text-teal-700 shrink-0">D{d.day || idx + 1}:</span>
                                                    <span className="text-stone-700 truncate">{d.title}</span>
                                                </div>
                                            ))}
                                            {sortedDays.length > 3 && (
                                                <p className="text-[11px] font-semibold text-teal-700">
                                                    +{sortedDays.length - 3} more {sortedDays.length - 3 === 1 ? "day" : "days"}...
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Actions */}
                                    <div className="px-6 py-3.5 bg-[#FAF8F5] border-t border-stone-200/70 flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setViewingItem({ ...it, days: sortedDays })}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600 text-stone-700 hover:text-teal-700 text-xs font-bold transition cursor-pointer"
                                        >
                                            <Eye size={13} />
                                            <span>Schedule</span>
                                        </button>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(it)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                                            >
                                                <Pencil size={13} />
                                                <span>Edit</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(it)}
                                                aria-label="Delete itinerary"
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

            {/* VIEW TIMELINE MODAL */}
            {viewingItem && (
                <div onClick={() => setViewingItem(null)} className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full shadow-2xl overflow-hidden my-auto">
                        <div className="px-6 py-5 bg-[#F6F3EE] border-b border-stone-200/80 flex items-center justify-between gap-4">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
                                    {viewingItem.days?.length || 0}-Day Travel Plan
                                </span>
                                <h2 className="text-xl font-bold text-stone-900 mt-0.5">{viewingItem.title}</h2>
                            </div>
                            <button type="button" onClick={() => setViewingItem(null)} className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-white cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                            {(viewingItem.days || []).map((d, idx) => (
                                <div key={d._id || idx} className="relative pl-6 border-l-2 border-teal-600/35 space-y-2">
                                    <span className="w-3 h-3 rounded-full bg-teal-700 absolute -left-1.75 top-1" />
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-lg bg-teal-700 text-amber-300 text-xs font-bold">
                                            Day {d.day || idx + 1}
                                        </span>
                                        <h3 className="text-base font-bold text-stone-900">{d.title}</h3>
                                    </div>

                                    <p className="text-sm text-stone-600 leading-relaxed">{d.description}</p>

                                    {d.activities?.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {d.activities.map((act, i) => (
                                                <span key={i} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-medium">
                                                    <Compass size={11} />
                                                    {act}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {(d.accommodation || d.meals?.length > 0) && (
                                        <div className="flex flex-wrap gap-2 pt-1 text-xs">
                                            {d.accommodation && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F3EE] text-stone-700 font-semibold">
                                                    <Hotel size={12} className="text-teal-700" />
                                                    {d.accommodation}
                                                </span>
                                            )}
                                            {d.meals?.length > 0 && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 font-semibold">
                                                    <Utensils size={12} className="text-amber-600" />
                                                    {d.meals.join(", ")}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT ITINERARY MODAL */}
            {editingItem && (
                <div onClick={() => !saving && setEditingItem(null)} className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl border border-stone-200 max-w-3xl w-full shadow-2xl overflow-hidden my-auto">
                        <div className="px-6 py-5 bg-[#F6F3EE] border-b border-stone-200/80 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-stone-900">Edit Itinerary</h2>
                            <button type="button" onClick={() => !saving && setEditingItem(null)} className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-white cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">Itinerary Title *</label>
                                <input type="text" required minLength={2} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={INPUT_CLS} />
                            </div>

                            {editDays.map((d, idx) => (
                                <div key={d.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="px-2.5 py-0.5 rounded-lg bg-teal-700 text-amber-300 text-xs font-bold">Day {idx + 1}</span>
                                        {editDays.length > 1 && (
                                            <button type="button" onClick={() => removeEditDay(idx)} className="text-xs font-bold text-rose-600 hover:underline cursor-pointer">
                                                Remove Day
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <input type="text" required minLength={2} value={d.title} onChange={(e) => updateEditDay(idx, { title: e.target.value })} placeholder="Day Heading *" className={INPUT_CLS} />
                                        <input type="text" value={d.accommodation} onChange={(e) => updateEditDay(idx, { accommodation: e.target.value })} placeholder="Stay / Accommodation" className={INPUT_CLS} />
                                    </div>

                                    <textarea rows={2} required minLength={10} value={d.description} onChange={(e) => updateEditDay(idx, { description: e.target.value })} placeholder="Day Overview *" className="w-full p-3 rounded-xl border border-stone-200 bg-white text-sm outline-none focus:border-teal-600 resize-none" />

                                    <div className="flex flex-wrap gap-1.5">
                                        {MEALS.map((meal) => {
                                            const active = d.meals.includes(meal);
                                            return (
                                                <button
                                                    key={meal}
                                                    type="button"
                                                    onClick={() => updateEditDay(idx, { meals: active ? d.meals.filter((m) => m !== meal) : [...d.meals, meal] })}
                                                    className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${active ? "bg-amber-300 border-amber-400 text-teal-950" : "bg-white border-stone-200 text-stone-600"}`}
                                                >
                                                    {active ? `✓ ${meal}` : `+ ${meal}`}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                                <button type="button" onClick={addEditDay} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F6F3EE] hover:bg-teal-50 text-teal-800 text-xs font-bold cursor-pointer">
                                    <Plus size={15} />
                                    <span>Add Day {editDays.length + 1}</span>
                                </button>

                                <div className="flex items-center gap-2.5">
                                    <button type="button" disabled={saving} onClick={() => setEditingItem(null)} className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-sm disabled:opacity-60 cursor-pointer">
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Itinerary;