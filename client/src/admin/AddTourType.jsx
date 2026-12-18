import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import { Compass, Image as ImageIcon, FileText, Tag, ArrowLeft, Sparkles, AlertCircle, Eye, Layers, Plus, CheckCircle2 } from "lucide-react";
import useGetAllTourType from "../hooks/useGetAllTourType";

const INITIAL_FORM = { name: "", description: "", image: "", isActive: true };
const INPUT_CLS = "w-full h-11 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";

const AddTourType = () => {
    const navigate = useNavigate();
    const { refetch } = useGetAllTourType() || {};
    const tourTypes = useSelector((store) => store?.tourType?.tourTypes) || [];

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [imageError, setImageError] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.title = "Add Tour Type | TripNest Admin";
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === "image") setImageError(false);
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = async (e, addAnother = false) => {
        e?.preventDefault?.();

        const name = formData?.name?.trim() || "";
        const description = formData?.description?.trim() || "";
        const image = formData?.image?.trim() || "";

        if (name.length < 2) return toast.error("Tour type name must be at least 2 characters");
        if (tourTypes.some((tt) => tt?.name?.trim()?.toLowerCase() === name.toLowerCase())) {
            return toast.error("A tour type with this name already exists");
        }
        if (description.length < 10) return toast.error("Description must be at least 10 characters");
        if (!image) return toast.error("Image URL is required");

        try {
            setLoading(true);
            const res = await axios.post( `${import.meta.env.VITE_TOUR_TYPE_ENDPOINT}/create-tour-type`,
                { name, description, image, isActive: Boolean(formData.isActive) },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res?.data?.success) {
                toast.success(res?.data?.message || "Tour type created successfully");
                await refetch?.();
                if (addAnother) {
                    setFormData(INITIAL_FORM);
                    setImageError(false);
                } else {
                    navigate("/admin/dashboard");
                }
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to create tour type");
        } finally {
            setLoading(false);
        }
    };

    const trimmedName = formData?.name?.trim() || "";
    const trimmedDesc = formData?.description?.trim() || "";
    const trimmedImage = formData?.image?.trim() || "";

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-7">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Catalog Management
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">Add New Tour Type</h1>
                        <p className="text-sm text-stone-500 mt-1">Create a travel category to organize destinations and packages.</p>
                    </div>

                    <Link to="/admin/dashboard" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition self-start">
                        <ArrowLeft size={15} />
                        <span>Back to Dashboard</span>
                    </Link>
                </div>
            </section>

            {/* MAIN GRID: FORM + LIVE PREVIEW */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* LEFT COLUMN: FORM */}
                <form onSubmit={(e) => handleSubmit(e, false)} className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 sm:p-8 space-y-5">
                    <div>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Category Details
                        </h2>
                        <p className="text-lg font-bold text-stone-900 mt-1">Tour Type Information</p>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">Tour Type Name *</label>
                        <div className="relative">
                            <Tag size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                            <input type="text" name="name" required minLength={2} value={formData.name} onChange={handleChange} placeholder="e.g. Adventure, Honeymoon, Cultural Heritage" className={INPUT_CLS} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">Cover Image URL *</label>
                        <div className="relative">
                            <ImageIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                            <input type="url" name="image" required value={formData.image} onChange={handleChange} placeholder="https://images.unsplash.com/photo-..." className={INPUT_CLS} />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-semibold text-stone-700 flex items-center gap-1.5">
                                <FileText size={15} className="text-teal-700" />
                                <span>Description *</span>
                            </label>
                            <span className={`text-[11px] font-semibold ${trimmedDesc.length >= 10 ? "text-emerald-700" : "text-stone-400"}`}>
                                {trimmedDesc.length} / 10 min chars
                            </span>
                        </div>
                        <textarea name="description" rows={4} required minLength={10} value={formData.description} onChange={handleChange} placeholder="Describe the experiences, travelers, and destinations in this category..." className="w-full p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white resize-none" />
                    </div>

                    <label className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-between gap-4 cursor-pointer">
                        <div>
                            <p className="text-sm font-bold text-stone-900">Active Category</p>
                            <p className="text-xs text-stone-500 mt-0.5">Make selectable when creating destinations and packages.</p>
                        </div>
                        <input type="checkbox" name="isActive" checked={Boolean(formData.isActive)} onChange={handleChange} className="sr-only peer" />
                        <div className="w-11 h-6 bg-stone-300 rounded-full relative shrink-0 peer-checked:bg-teal-700 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                    </label>

                    <div className="pt-3 border-t border-stone-100 flex flex-wrap justify-end gap-3">
                        <button type="button" disabled={loading} onClick={(e) => handleSubmit(e, true)} className="inline-flex items-center gap-2 px-5 h-11 rounded-xl border border-teal-700/30 bg-teal-50/70 hover:bg-teal-50 text-teal-800 font-semibold text-sm transition disabled:opacity-60 cursor-pointer">
                            <Plus size={16} />
                            <span>Save &amp; Add Another</span>
                        </button>
                        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition disabled:opacity-60 cursor-pointer">
                            <CheckCircle2 size={16} />
                            <span>{loading ? "Creating..." : "Create Tour Type"}</span>
                        </button>
                    </div>
                </form>

                {/* RIGHT COLUMN: LIVE PREVIEW & EXISTING CATEGORIES */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <Eye size={14} />
                                <span>Live Preview</span>
                            </h2>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${formData.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-stone-100 text-stone-500 border-stone-200"}`}>
                                {formData.isActive ? "Active" : "Inactive"}
                            </span>
                        </div>

                        <div className="rounded-2xl overflow-hidden border border-stone-200/80 bg-[#FAF8F5]">
                            <div className="relative h-48 bg-stone-200 flex items-center justify-center overflow-hidden">
                                {trimmedImage && !imageError ? (
                                    <img src={trimmedImage} alt={trimmedName || "Tour type preview"} onError={() => setImageError(true)} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-center px-4 text-stone-400 text-xs">
                                        {imageError ? <AlertCircle size={24} className="mx-auto text-rose-500 mb-1.5" /> : <Compass size={26} className="mx-auto text-teal-700/50 mb-1.5" />}
                                        <p className={imageError ? "font-semibold text-rose-600" : ""}>
                                            {imageError ? "Could not load image from this URL" : "Paste an image URL to preview cover"}
                                        </p>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-linear-to-t from-teal-950/80 via-transparent to-transparent pointer-events-none" />
                                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-teal-800 text-[11px] font-bold">
                                    <Sparkles size={11} />
                                    Category
                                </span>
                                <h3 className="absolute bottom-3.5 left-4 right-4 text-lg font-bold text-white truncate">
                                    {trimmedName || "Tour Type Name"}
                                </h3>
                            </div>

                            <div className="p-4">
                                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-3">
                                    {trimmedDesc || "Your tour category description will appear here once entered."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-3">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <Layers size={14} />
                            <span>Existing Tour Types ({tourTypes.length})</span>
                        </h2>

                        {tourTypes.length === 0 ? (
                            <p className="text-xs text-stone-500 py-1">No tour types created yet.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {tourTypes.map((tt, idx) => (
                                    <span key={tt?._id || idx} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${tt?.isActive !== false ? "bg-[#F6F3EE] text-stone-800 border-stone-200/80" : "bg-stone-100 text-stone-400 border-stone-200/60"}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${tt?.isActive !== false ? "bg-teal-600" : "bg-stone-400"}`} />
                                        {tt?.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddTourType;