import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    Package, MapPin, Calendar, Clock, Users, IndianRupee, Image as ImageIcon,
    FileText, Sparkles, CheckCircle2, XCircle, X, ArrowLeft, Eye,
    AlertCircle, Tag, Compass, ListChecks
} from "lucide-react";

import useGetPackageById from "../hooks/useGetPackageById";
import useGetAllPackage from "../hooks/useGetAllPackage";
import useGetAllDestination from "../hooks/useGetAllDestination";
import useGetAllItinerary from "../hooks/useGetAllItinerary";
import useGetAllTourType from "../hooks/useGetAllTourType";
import SkeletonLoader from "../components/extra/SkeletonLoader";

const INPUT_CLS =
    "w-full h-11 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";
const formatINR = (val) => `₹${Math.round(Number(val) || 0).toLocaleString("en-IN")}`;
const extractId = (field) => (typeof field === "object" ? field?._id || "" : field || "");

const TagListField = ({ label, Icon, value, onChange, onAdd, items, onRemove, placeholder, chipCls, btnCls }) => (
    <div>
        <label className="text-sm font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5">
            {Icon && <Icon size={15} className="text-teal-700" />}
            <span>{label}</span>
        </label>
        <div className="flex gap-2">
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAdd())}
                placeholder={placeholder}
                className="flex-1 h-10 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
            <button type="button" onClick={onAdd} className={`px-3.5 h-10 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${btnCls}`}>
                Add
            </button>
        </div>
        {items.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
                {items.map((item, idx) => (
                    <span key={`${item}-${idx}`} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium ${chipCls}`}>
                        <span>{item}</span>
                        <button type="button" onClick={() => onRemove(idx)} className="opacity-70 hover:opacity-100 cursor-pointer">
                            <X size={13} />
                        </button>
                    </span>
                ))}
            </div>
        )}
    </div>
);

const EditPackage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    useGetPackageById(id);
    const { refetch: refetchPackages } = useGetAllPackage() || {};
    useGetAllDestination();
    useGetAllItinerary();
    useGetAllTourType();

    const { selectedPackage, packages = [], loading: pkgLoading } = useSelector((store) => store.package);
    const destinations = useSelector((store) => store?.destination?.destinations) || [];
    const tourTypes = useSelector((store) => store?.tourType?.tourTypes) || [];
    const itinerarySlice = useSelector((store) => store?.itinerary);
    const itineraries = itinerarySlice?.itineraries || itinerarySlice?.itinerary || [];

    const [formData, setFormData] = useState(null);
    const [inputs, setInputs] = useState({ images: "", highlights: "", inclusions: "", exclusions: "" });
    const [imgError, setImgError] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        document.title = selectedPackage?.name
            ? `Edit ${selectedPackage.name} | TripNest Admin`
            : "Edit Package | TripNest Admin";
    }, [selectedPackage]);

    // Populate form once selectedPackage matches route :id
    useEffect(() => {
        if (selectedPackage?._id === id) {
            setFormData({
                name: selectedPackage.name || "",
                description: selectedPackage.description || "",
                destination: extractId(selectedPackage.destination),
                tourType: extractId(selectedPackage.tourType),
                itinerary: extractId(selectedPackage.itinerary),
                location: selectedPackage.location || "",
                days: selectedPackage.duration?.days ?? 3,
                nights: selectedPackage.duration?.nights ?? 2,
                price: selectedPackage.price ?? "",
                discountedPrice: selectedPackage.discountedPrice ?? "",
                maxGroupSize: selectedPackage.maxGroupSize ?? 10,
                images: selectedPackage.images || [],
                highlights: selectedPackage.highlights || [],
                inclusions: selectedPackage.inclusions || [],
                exclusions: selectedPackage.exclusions || [],
                isFeatured: Boolean(selectedPackage.isFeatured),
                isActive: selectedPackage.isActive !== false,
            });
            setImgError(false);
        }
    }, [selectedPackage, id]);

    const activeDestinations = useMemo(
        () => destinations.filter((d) => d?.isActive !== false || d?._id === formData?.destination),
        [destinations, formData?.destination]
    );

    const activeTourTypes = useMemo(
        () => tourTypes.filter((t) => t?.isActive !== false || t?._id === formData?.tourType),
        [tourTypes, formData?.tourType]
    );

    // Keep current package's itinerary + any unassigned itineraries selectable
    const selectableItineraries = useMemo(() => {
        const currentItId = extractId(selectedPackage?.itinerary);
        const usedByOthers = new Set(
            packages
                .filter((p) => p?._id !== id)
                .map((p) => extractId(p?.itinerary))
                .filter(Boolean)
        );
        return Array.isArray(itineraries)
            ? itineraries.filter((it) => it?._id && (!usedByOthers.has(it._id) || it._id === currentItId))
            : [];
    }, [packages, itineraries, selectedPackage, id]);

    if (pkgLoading || !formData) {
        return (
            <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] px-4 sm:px-6 lg:px-8 py-10">
                <div className="max-w-7xl mx-auto space-y-6">
                    <SkeletonLoader variant="line" width={240} height={32} />
                    <SkeletonLoader variant="card" count={3} />
                </div>
            </div>
        );
    }

    const selectedDest = activeDestinations.find((d) => d?._id === formData.destination);
    const selectedType = activeTourTypes.find((t) => t?._id === formData.tourType);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const addItem = (field, label) => {
        const val = inputs[field]?.trim();
        if (!val) return;
        if (formData[field].some((item) => item.toLowerCase() === val.toLowerCase())) {
            return toast.error(`Duplicate ${label}`);
        }
        if (field === "images" && formData.images.length === 0) setImgError(false);
        setFormData((prev) => ({ ...prev, [field]: [...prev[field], val] }));
        setInputs((prev) => ({ ...prev, [field]: "" }));
    };

    const removeItem = (field, idx) => {
        if (field === "images" && idx === 0) setImgError(false);
        setFormData((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== idx) }));
    };

    const flush = (list, text) => {
        const val = text?.trim();
        return val && !list.some((i) => i.toLowerCase() === val.toLowerCase()) ? [...list, val] : list;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const name = formData.name.trim();
        const description = formData.description.trim();
        const location = formData.location.trim();
        const images = flush(formData.images, inputs.images);
        const days = Number(formData.days);
        const nights = Number(formData.nights);
        const price = Number(formData.price);
        const discountedPrice = formData.discountedPrice !== "" && formData.discountedPrice !== null
            ? Number(formData.discountedPrice)
            : null;
        const maxGroupSize = Number(formData.maxGroupSize) || 10;

        if (name.length < 2) return toast.error("Package name must be at least 2 characters");
        if (description.length < 10) return toast.error("Description must be at least 10 characters");
        if (!formData.destination || !formData.itinerary) return toast.error("Select both destination and itinerary");
        if (!Number.isInteger(days) || days < 1 || !Number.isInteger(nights) || nights < 0) return toast.error("Invalid duration");
        if (formData.price === "" || Number.isNaN(price) || price < 0) return toast.error("Enter a valid price");
        if (discountedPrice !== null && (Number.isNaN(discountedPrice) || discountedPrice < 0 || discountedPrice > price)) {
            return toast.error("Discounted price must be between 0 and regular price");
        }
        if (images.length === 0) return toast.error("At least one image URL is required");

        try {
            setSaving(true);
            const hadTourType = Boolean(extractId(selectedPackage?.tourType));

            const payload = {
                name,
                description,
                destination: formData.destination,
                ...(formData.tourType
                    ? { tourType: formData.tourType }
                    : hadTourType
                        ? { tourType: null }
                        : {}),
                itinerary: formData.itinerary,
                ...(location ? { location } : {}),
                duration: { days, nights },
                price,
                ...(discountedPrice !== null ? { discountedPrice } : {}),
                maxGroupSize,
                images,
                highlights: flush(formData.highlights, inputs.highlights),
                inclusions: flush(formData.inclusions, inputs.inclusions),
                exclusions: flush(formData.exclusions, inputs.exclusions),
                isFeatured: Boolean(formData.isFeatured),
                isActive: Boolean(formData.isActive),
            };

            const res = await axios.put(
                `${import.meta.env.VITE_PACKAGE_ENDPOINT}/update-package/${id}`,
                payload,
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );

            if (res?.data?.success) {
                toast.success(res.data.message || "Package updated successfully");
                await refetchPackages?.();
                navigate("/admin/manage-packages");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update package");
        } finally {
            setSaving(false);
        }
    };

    const previewCover = formData.images?.[0] || inputs.images.trim();
    const numericPrice = Number(formData.price) || 0;
    const hasDiscount =
        formData.discountedPrice !== "" &&
        formData.discountedPrice !== null &&
        Number(formData.discountedPrice) < numericPrice &&
        numericPrice > 0;
    const discountPct = hasDiscount
        ? Math.round(((numericPrice - Number(formData.discountedPrice)) / numericPrice) * 100)
        : 0;

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-7">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Edit Catalog Item
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
                            Edit Tour Package
                        </h1>
                    </div>
                    <Link
                        to="/admin/manage-packages"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition self-start"
                    >
                        <ArrowLeft size={15} />
                        <span>Manage Packages</span>
                    </Link>
                </div>
            </section>

            {/* FORM + LIVE PREVIEW */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
                    {/* 1. CORE DETAILS */}
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
                        <h2 className="text-base font-bold text-stone-900">1. Core Details &amp; Linking</h2>

                        <div className="relative">
                            <Package size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                            <input
                                type="text"
                                name="name"
                                required
                                minLength={2}
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Package Title *"
                                className={`${INPUT_CLS} pl-10`}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <select name="destination" required value={formData.destination} onChange={handleChange} className={`${INPUT_CLS} cursor-pointer`}>
                                <option value="">Select Destination *</option>
                                {activeDestinations.map((d) => (
                                    <option key={d?._id} value={d?._id}>{d?.name}</option>
                                ))}
                            </select>

                            <select name="itinerary" required value={formData.itinerary} onChange={handleChange} className={`${INPUT_CLS} cursor-pointer`}>
                                <option value="">Select Itinerary *</option>
                                {selectableItineraries.map((it, i) => (
                                    <option key={it?._id} value={it?._id}>
                                        {it?.title || it?.name || `Itinerary #${i + 1}`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="relative">
                                <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700 pointer-events-none" />
                                <select name="tourType" value={formData.tourType} onChange={handleChange} className={`${INPUT_CLS} pl-10 cursor-pointer`}>
                                    <option value="">Tour Type (Optional)</option>
                                    {activeTourTypes.map((t) => (
                                        <option key={t?._id} value={t?._id}>{t?.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="relative">
                                <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Route Label (e.g. Shillong · Dawki)"
                                    className={`${INPUT_CLS} pl-10`}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-semibold text-stone-700 flex items-center gap-1">
                                    <FileText size={14} className="text-teal-700" /> Description *
                                </span>
                                <span className="text-stone-400">{formData.description.trim().length} / 10 min</span>
                            </div>
                            <textarea
                                name="description"
                                rows={3}
                                required
                                minLength={10}
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-sm outline-none focus:border-teal-600 focus:bg-white resize-none"
                            />
                        </div>
                    </div>

                    {/* 2. DURATION & PRICING */}
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
                        <h2 className="text-base font-bold text-stone-900">2. Duration, Pricing &amp; Group Size</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                            {[
                                { name: "days", label: "Days *", min: 1, Icon: Calendar },
                                { name: "nights", label: "Nights *", min: 0, Icon: Clock },
                                { name: "maxGroupSize", label: "Max Pax", min: 1, Icon: Users },
                                { name: "price", label: "Price (₹) *", min: 0, Icon: IndianRupee },
                                { name: "discountedPrice", label: "Offer (₹)", min: 0, Icon: IndianRupee },
                            ].map(({ name, label, min, Icon }) => (
                                <div key={name}>
                                    <label className="block text-xs font-semibold text-stone-600 mb-1">{label}</label>
                                    <div className="relative">
                                        <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700" />
                                        <input
                                            type="number"
                                            name={name}
                                            min={min}
                                            required={label.includes("*")}
                                            value={formData[name] ?? ""}
                                            onChange={handleChange}
                                            className={`${INPUT_CLS} pl-8`}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 3. PHOTO GALLERY */}
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
                        <h2 className="text-base font-bold text-stone-900">3. Photo Gallery *</h2>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <ImageIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
                                <input
                                    type="url"
                                    value={inputs.images}
                                    onChange={(e) => {
                                        setInputs((p) => ({ ...p, images: e.target.value }));
                                        if (!formData.images.length) setImgError(false);
                                    }}
                                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem("images", "image URL"))}
                                    placeholder="Paste image URL and click Add..."
                                    className={`${INPUT_CLS} pl-10 h-10`}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => addItem("images", "image URL")}
                                className="px-4 h-10 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                                Add
                            </button>
                        </div>

                        {formData.images.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {formData.images.map((url, idx) => (
                                    <div key={`${url}-${idx}`} className="relative h-24 rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                                        <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                                        {idx === 0 && (
                                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-teal-900/85 text-amber-300 text-[10px] font-bold">
                                                Cover
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeItem("images", idx)}
                                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-black/65 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                                        >
                                            <X size={13} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 4. HIGHLIGHTS, INCLUSIONS & EXCLUSIONS */}
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-5">
                        <h2 className="text-base font-bold text-stone-900">4. Highlights, Inclusions &amp; Exclusions</h2>
                        <TagListField label="Trip Highlights" Icon={ListChecks} value={inputs.highlights} onChange={(v) => setInputs((p) => ({ ...p, highlights: v }))} onAdd={() => addItem("highlights", "highlight")} items={formData.highlights} onRemove={(i) => removeItem("highlights", i)} placeholder="Add highlight..." chipCls="bg-amber-50 text-stone-800 border-amber-200" btnCls="bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <TagListField label="What's Included" Icon={CheckCircle2} value={inputs.inclusions} onChange={(v) => setInputs((p) => ({ ...p, inclusions: v }))} onAdd={() => addItem("inclusions", "inclusion")} items={formData.inclusions} onRemove={(i) => removeItem("inclusions", i)} placeholder="Add inclusion..." chipCls="bg-emerald-50 text-emerald-900 border-emerald-200" btnCls="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white" />
                            <TagListField label="What's Excluded" Icon={XCircle} value={inputs.exclusions} onChange={(v) => setInputs((p) => ({ ...p, exclusions: v }))} onAdd={() => addItem("exclusions", "exclusion")} items={formData.exclusions} onRemove={(i) => removeItem("exclusions", i)} placeholder="Add exclusion..." chipCls="bg-rose-50 text-rose-900 border-rose-200" btnCls="bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white" />
                        </div>
                    </div>

                    {/* 5. VISIBILITY & SUBMIT */}
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[
                                { name: "isFeatured", title: "Featured Package", desc: "Highlight on homepage & top picks", accent: "peer-checked:bg-amber-500" },
                                { name: "isActive", title: "Active & Bookable", desc: "Visible to visitors for bookings", accent: "peer-checked:bg-teal-700" },
                            ].map(({ name, title, desc, accent }) => (
                                <label key={name} className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-between gap-3 cursor-pointer">
                                    <div>
                                        <p className="text-sm font-bold text-stone-900">{title}</p>
                                        <p className="text-xs text-stone-500">{desc}</p>
                                    </div>
                                    <input type="checkbox" name={name} checked={Boolean(formData[name])} onChange={handleChange} className="sr-only peer" />
                                    <div className={`w-11 h-6 bg-stone-300 rounded-full relative shrink-0 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 ${accent}`} />
                                </label>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-stone-100 flex flex-wrap justify-end gap-3">
                            <Link
                                to="/admin/manage-packages"
                                className="inline-flex items-center px-5 h-11 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 font-semibold text-sm"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm shadow-md shadow-teal-700/20 disabled:opacity-60 cursor-pointer"
                            >
                                <CheckCircle2 size={16} />
                                <span>{saving ? "Saving Changes..." : "Save Changes"}</span>
                            </button>
                        </div>
                    </div>
                </form>

                {/* LIVE CARD PREVIEW */}
                <div className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-3xl border border-stone-200/80 shadow-xs p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-1.5">
                            <Eye size={14} /> Live Preview
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${formData.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-stone-100 text-stone-500 border-stone-200"}`}>
                            {formData.isActive ? "Active" : "Draft"}
                        </span>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-stone-200/80 bg-[#FAF8F5]">
                        <div className="relative h-48 bg-stone-200 flex items-center justify-center overflow-hidden">
                            {previewCover && !imgError ? (
                                <img src={previewCover} alt="Preview" onError={() => setImgError(true)} className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center text-stone-400 text-xs px-4">
                                    {imgError ? <AlertCircle size={22} className="mx-auto text-rose-500 mb-1" /> : <Compass size={24} className="mx-auto text-teal-700/50 mb-1" />}
                                    {imgError ? "Invalid image URL" : "Add cover image URL"}
                                </div>
                            )}
                            <div className="absolute inset-0 bg-linear-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />
                            <div className="absolute top-3 left-3 flex gap-1.5">
                                {formData.isFeatured && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-300 text-teal-950 text-[11px] font-bold">
                                        <Sparkles size={11} /> Featured
                                    </span>
                                )}
                                {(selectedType?.name || selectedDest?.name) && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-black/50 text-white text-[11px] font-semibold">
                                        {selectedType?.name || selectedDest?.name}
                                    </span>
                                )}
                            </div>
                            {discountPct > 0 && (
                                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
                                    {discountPct}% OFF
                                </span>
                            )}
                            <div className="absolute bottom-2.5 left-3.5 right-3.5 flex justify-between text-xs text-white font-medium">
                                <span>{formData.days || 1}D / {formData.nights || 0}N</span>
                                <span>Max {formData.maxGroupSize || 10} Pax</span>
                            </div>
                        </div>

                        <div className="p-4 space-y-2.5">
                            <p className="text-xs text-teal-700 font-semibold truncate">
                                {formData.location.trim() || selectedDest?.name || "Destination Location"}
                            </p>
                            <h3 className="text-base font-bold text-stone-900 line-clamp-1">
                                {formData.name.trim() || "Tour Package Title"}
                            </h3>
                            <p className="text-xs text-stone-500 line-clamp-2">
                                {formData.description.trim() || "Package description preview..."}
                            </p>
                            <div className="pt-2.5 border-t border-stone-200/70 flex items-baseline justify-between">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-lg font-bold text-teal-800">
                                        {formatINR(hasDiscount ? formData.discountedPrice : numericPrice)}
                                    </span>
                                    {hasDiscount && (
                                        <span className="text-xs text-stone-400 line-through">
                                            {formatINR(numericPrice)}
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs font-bold text-teal-700">{formData.images.length} photos</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditPackage;