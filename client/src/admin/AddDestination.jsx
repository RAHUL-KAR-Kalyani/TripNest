import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import {
    MapPin,
    Image as ImageIcon,
    FileText,
    Compass,
    ArrowLeft,
    Plus,
    X,
    Eye,
    AlertCircle,
    Layers,
    CheckCircle2,
    Tag
} from "lucide-react";
import useGetAllDestination from "../hooks/useGetAllDestination";
import useGetAllTourType from "../hooks/useGetAllTourType";

const INITIAL_FORM = {
    name: "",
    tourType: "",
    description: "",
    image: "",
    states: [],
    isActive: true,
};

const AddDestination = () => {
    const navigate = useNavigate();
    const { refetch: refetchDestinations } = useGetAllDestination() || {};
    useGetAllTourType();

    const destinations =
        useSelector((store) => store?.destination?.destinations) || [];
    const tourTypes =
        useSelector((store) => store?.tourType?.tourTypes) || [];

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [stateInput, setStateInput] = useState("");
    const [imageError, setImageError] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.title = "Add Destination | TripNest Admin";
    }, []);

    // Only active tour types can be linked on creation (matches backend validateTourType)
    const activeTourTypes = useMemo(
        () => tourTypes.filter((tt) => tt?.isActive !== false),
        [tourTypes]
    );

    const selectedTourTypeObj = useMemo(
        () => activeTourTypes.find((tt) => tt?._id === formData.tourType),
        [activeTourTypes, formData.tourType]
    );

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === "image") {
            setImageError(false);
        }
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleAddState = () => {
        const cleaned = stateInput.trim();
        if (!cleaned) return;

        const alreadyAdded = formData.states.some(
            (st) => st.toLowerCase() === cleaned.toLowerCase()
        );
        if (alreadyAdded) {
            toast.error(`"${cleaned}" is already added`);
            return;
        }

        setFormData((prev) => ({
            ...prev,
            states: [...prev.states, cleaned],
        }));
        setStateInput("");
    };

    const handleStateKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddState();
        }
    };

    const handleRemoveState = (stateToRemove) => {
        setFormData((prev) => ({
            ...prev,
            states: prev.states.filter((st) => st !== stateToRemove),
        }));
    };

    const validateForm = (finalStates) => {
        const trimmedName = formData?.name?.trim() || "";
        const trimmedDesc = formData?.description?.trim() || "";
        const trimmedImage = formData?.image?.trim() || "";

        if (trimmedName.length < 2) {
            toast.error("Destination name must be at least 2 characters");
            return false;
        }

        const isDuplicate = destinations.some(
            (dest) =>
                dest?.name?.trim()?.toLowerCase() === trimmedName.toLowerCase()
        );
        if (isDuplicate) {
            toast.error("Destination name already exists");
            return false;
        }

        if (trimmedDesc.length < 10) {
            toast.error("Description must be at least 10 characters");
            return false;
        }

        if (!trimmedImage) {
            toast.error("Cover image URL is required");
            return false;
        }

        if (finalStates.length === 0) {
            toast.error("Add at least one state or region");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e, addAnother = false) => {
        e?.preventDefault?.();

        // Include any unsubmitted state text still sitting in the input box
        const pendingState = stateInput.trim();
        const finalStates =
            pendingState &&
                !formData.states.some(
                    (st) => st.toLowerCase() === pendingState.toLowerCase()
                )
                ? [...formData.states, pendingState]
                : formData.states;

        if (!validateForm(finalStates)) return;

        try {
            setLoading(true);

            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                image: formData.image.trim(),
                states: finalStates,
                isActive: Boolean(formData.isActive),
                ...(formData.tourType ? { tourType: formData.tourType } : {}),
            };

            const res = await axios.post(
                `${import.meta.env.VITE_DESTINATION_ENDPOINT}/create-destination`,
                payload,
                {
                    headers: { "Content-Type": "application/json" },
                    withCredentials: true,
                }
            );

            if (res?.data?.success) {
                toast.success(
                    res?.data?.message || "Destination created successfully"
                );
                await refetchDestinations?.();

                if (addAnother) {
                    setFormData(INITIAL_FORM);
                    setStateInput("");
                    setImageError(false);
                } else {
                    navigate("/destinations");
                }
            }
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Failed to create destination"
            );
        } finally {
            setLoading(false);
        }
    };

    const trimmedName = formData?.name?.trim() || "";
    const trimmedDesc = formData?.description?.trim() || "";
    const trimmedImage = formData?.image?.trim() || "";
    const previewStatesLabel =
        formData.states.length > 0
            ? formData.states.join(", ")
            : stateInput.trim() || "States / Regions";

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* TOP HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Catalog Management
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                            Add New Destination
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Publish a curated travel destination with covered states, category tags, and imagery.
                        </p>
                    </div>


                    <div className="flex gap-4">
                        <Link
                            to="/destinations"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition self-start sm:self-auto"
                        >
                            <ArrowLeft size={15} />
                            <span>All Destinations</span>
                        </Link>
                        <Link to="/admin/manage-destinations" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition self-start">
                            {/* <ArrowLeft size={15} /> */}
                            <span>Manage Destinations</span>
                        </Link>
                    </div>



                </div>
            </section>

            {/* MAIN GRID: FORM + LIVE PREVIEW */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT COLUMN: FORM */}
                    <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 sm:p-8">
                        <div className="mb-6">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Destination Details
                            </h2>
                            <p className="text-lg font-bold text-stone-900 mt-1">
                                Location &amp; Overview
                            </p>
                        </div>

                        <form
                            onSubmit={(e) => handleSubmit(e, false)}
                            className="space-y-5"
                        >
                            {/* Destination Name & Tour Type */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                        Destination Name *
                                    </label>
                                    <div className="relative">
                                        <MapPin
                                            size={16}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700"
                                        />
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            minLength={2}
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="e.g. Meghalaya & Kaziranga"
                                            className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                        Tour Type{" "}
                                        <span className="text-xs font-normal text-stone-400">
                                            (Optional)
                                        </span>
                                    </label>
                                    <div className="relative">
                                        <Tag
                                            size={16}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700 pointer-events-none"
                                        />
                                        <select
                                            name="tourType"
                                            value={formData.tourType}
                                            onChange={handleChange}
                                            className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white cursor-pointer"
                                        >
                                            <option value="">
                                                Select a tour type...
                                            </option>
                                            {activeTourTypes.map((tt) => (
                                                <option
                                                    key={tt?._id}
                                                    value={tt?._id}
                                                >
                                                    {tt?.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Cover Image URL */}
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                    Cover Image URL *
                                </label>
                                <div className="relative">
                                    <ImageIcon
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700"
                                    />
                                    <input
                                        type="url"
                                        name="image"
                                        required
                                        value={formData.image}
                                        onChange={handleChange}
                                        placeholder="https://images.unsplash.com/photo-..."
                                        className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                    />
                                </div>
                            </div>

                            {/* States / Regions Tag Builder */}
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                    States / Regions Covered *
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={stateInput}
                                        onChange={(e) =>
                                            setStateInput(e.target.value)
                                        }
                                        onKeyDown={handleStateKeyDown}
                                        placeholder="Type state (e.g. Assam) and press Enter"
                                        className="flex-1 h-11 px-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddState}
                                        className="px-4 h-11 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                                    >
                                        <Plus size={15} />
                                        <span>Add</span>
                                    </button>
                                </div>

                                {formData.states.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {formData.states.map((st) => (
                                            <span
                                                key={st}
                                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold"
                                            >
                                                <span>{st}</span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveState(st)
                                                    }
                                                    aria-label={`Remove ${st}`}
                                                    className="text-teal-600 hover:text-rose-600 transition cursor-pointer"
                                                >
                                                    <X size={13} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Description */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-sm font-semibold text-stone-700 flex items-center gap-1.5">
                                        <FileText
                                            size={15}
                                            className="text-teal-700"
                                        />
                                        <span>Description *</span>
                                    </label>
                                    <span
                                        className={`text-[11px] font-semibold ${trimmedDesc.length >= 10
                                            ? "text-emerald-700"
                                            : "text-stone-400"
                                            }`}
                                    >
                                        {trimmedDesc.length} / 10 min chars
                                    </span>
                                </div>

                                <textarea
                                    name="description"
                                    rows={4}
                                    required
                                    minLength={10}
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Highlight scenic landscapes, best travel seasons, culture, and key attractions..."
                                    className="w-full p-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white resize-none"
                                />
                            </div>

                            {/* Active Status Toggle */}
                            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-bold text-stone-900">
                                        Active Destination
                                    </p>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Show this destination on the public site and allow packages to link to it.
                                    </p>
                                </div>

                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        name="isActive"
                                        checked={Boolean(formData.isActive)}
                                        onChange={handleChange}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-stone-300 rounded-full peer peer-checked:bg-teal-700 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                                </label>
                            </div>

                            {/* Submit Actions */}
                            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={(e) => handleSubmit(e, true)}
                                    className="inline-flex items-center gap-2 px-5 h-12 rounded-xl border border-teal-700/30 bg-teal-50/70 hover:bg-teal-50 text-teal-800 font-semibold text-sm transition disabled:opacity-60 cursor-pointer"
                                >
                                    <Plus size={16} />
                                    <span>Save &amp; Add Another</span>
                                </button>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition disabled:opacity-60 cursor-pointer"
                                >
                                    <CheckCircle2 size={16} />
                                    <span>
                                        {loading
                                            ? "Creating..."
                                            : "Create Destination"}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* RIGHT COLUMN: LIVE PREVIEW & EXISTING DESTINATIONS */}
                    <div className="lg:col-span-5 space-y-6">
                        {/* Live Card Preview */}
                        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                    <Eye size={14} />
                                    <span>Live Card Preview</span>
                                </h2>
                                <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${formData.isActive
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : "bg-stone-100 text-stone-500 border-stone-200"
                                        }`}
                                >
                                    {formData.isActive ? "Active" : "Inactive"}
                                </span>
                            </div>

                            <div className="rounded-2xl overflow-hidden border border-stone-200/80 bg-[#FAF8F5]">
                                <div className="relative h-64 bg-stone-200 flex items-center justify-center overflow-hidden">
                                    {trimmedImage && !imageError ? (
                                        <img
                                            src={trimmedImage}
                                            alt={
                                                trimmedName ||
                                                "Destination preview"
                                            }
                                            onError={() => setImageError(true)}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="text-center px-4 text-stone-400">
                                            {imageError ? (
                                                <>
                                                    <AlertCircle
                                                        size={24}
                                                        className="mx-auto text-rose-500 mb-1.5"
                                                    />
                                                    <p className="text-xs font-semibold text-rose-600">
                                                        Could not load image from this URL
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <Compass
                                                        size={26}
                                                        className="mx-auto text-teal-700/50 mb-1.5"
                                                    />
                                                    <p className="text-xs">
                                                        Paste an image URL to preview cover
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-linear-to-t from-teal-950/90 via-slate-900/20 to-transparent pointer-events-none" />

                                    <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white">
                                        {selectedTourTypeObj?.name ||
                                            "Curated Escape"}
                                    </div>

                                    <div className="absolute bottom-4 left-4 right-4 text-white">
                                        <p className="text-xs text-amber-300 font-medium flex items-center gap-1 truncate">
                                            <MapPin
                                                size={12}
                                                className="shrink-0"
                                            />
                                            <span className="truncate">
                                                {previewStatesLabel}
                                            </span>
                                        </p>
                                        <h3 className="text-lg font-bold mt-0.5 capitalize truncate">
                                            {trimmedName || "Destination Name"}
                                        </h3>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-3">
                                        {trimmedDesc ||
                                            "Your destination overview will appear here once entered."}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Existing Destinations List */}
                        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-3">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <Layers size={14} />
                                <span>
                                    Existing Destinations ({destinations.length})
                                </span>
                            </h2>

                            {destinations.length === 0 ? (
                                <p className="text-xs text-stone-500 py-2">
                                    No destinations created yet.
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {destinations.map((dest, idx) => (
                                        <span
                                            key={dest?._id || idx}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border capitalize ${dest?.isActive !== false
                                                ? "bg-[#F6F3EE] text-stone-800 border-stone-200/80"
                                                : "bg-stone-100 text-stone-400 border-stone-200/60"
                                                }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${dest?.isActive !== false
                                                    ? "bg-teal-600"
                                                    : "bg-stone-400"
                                                    }`}
                                            />
                                            {dest?.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddDestination;