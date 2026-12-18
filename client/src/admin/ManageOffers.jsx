import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Ticket, Plus, Trash2, Copy, Sparkles, Calendar, Percent, IndianRupee, RefreshCw } from "lucide-react";

const INPUT_CLS =
    "w-full h-10 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";

const HIDDEN_SCROLLBAR_CLS = "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

const defaultExpiry = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
};

const INITIAL_FORM = {
    title: "",
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: "",
    maxDiscountAmount: "",
    minOrderAmount: "",
    validUntil: defaultExpiry(),
    usageLimit: "",
    isActive: true,
};

const OfferCardSkeleton = () => (
    <div className="sm:h-31 bg-[#FAF8F5] rounded-2xl border border-stone-200/80 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
                <Skeleton width={88} height={22} borderRadius={8} />
                <Skeleton width={74} height={22} borderRadius={999} />
                <Skeleton width={56} height={22} borderRadius={999} />
            </div>
            <Skeleton width="45%" height={16} />
            <Skeleton width="72%" height={13} />
            <div className="flex flex-wrap gap-3 pt-0.5">
                <Skeleton width={90} height={12} />
                <Skeleton width={110} height={12} />
                <Skeleton width={70} height={12} />
            </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
            <Skeleton width={66} height={30} borderRadius={12} />
            <Skeleton width={30} height={30} borderRadius={12} />
        </div>
    </div>
);


const ManageOffers = () => {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM);

    useEffect(() => {
        document.title = "Offers & Coupons | TripNest Admin";
    }, []);

    const fetchOffers = useCallback(async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${import.meta.env.VITE_OFFER_ENDPOINT}/all`, {
                withCredentials: true,
            });
            if (res?.data?.success) setOffers(res.data.offers || []);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load offers");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOffers();
    }, [fetchOffers]);

    const generateRandomCode = () => {
        const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
        setFormData((prev) => ({ ...prev, code: `TRIP${suffix}` }));
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : name === "code" ? value.toUpperCase() : value,
        }));
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const payload = {
                ...formData,
                title: formData.title.trim(),
                code: formData.code.trim().toUpperCase(),
                description: formData.description.trim(),
                discountValue: Number(formData.discountValue),
                maxDiscountAmount: formData.maxDiscountAmount !== "" ? Number(formData.maxDiscountAmount) : null,
                minOrderAmount: formData.minOrderAmount !== "" ? Number(formData.minOrderAmount) : 0,
                usageLimit: formData.usageLimit !== "" ? Number(formData.usageLimit) : null,
            };

            const res = await axios.post(`${import.meta.env.VITE_OFFER_ENDPOINT}/create-offer`, payload, { headers: { "Content-Type": "application/json" }, withCredentials: true });

            if (res?.data?.success) {
                toast.success(res.data.message || "Offer created");
                setOffers((prev) => [res.data.offer, ...prev]);
                setFormData(INITIAL_FORM);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to create offer");
        } finally {
            setSaving(false);
        }
    };

    const toggleActive = async (offer) => {
        try {
            const res = await axios.patch(
                `${import.meta.env.VITE_OFFER_ENDPOINT}/update-offer/${offer._id}`,
                { isActive: !offer.isActive },
                { headers: { "Content-Type": "application/json" }, withCredentials: true }
            );
            if (res?.data?.success) {
                setOffers((prev) => prev.map((o) => (o._id === offer._id ? res.data.offer : o)));
                toast.success(`Coupon ${res.data.offer.isActive ? "activated" : "paused"}`);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update status");
        }
    };

    const handleDelete = async (offer) => {
        if (!window.confirm(`Delete coupon "${offer.code}"?`)) return;
        try {
            const res = await axios.delete(
                `${import.meta.env.VITE_OFFER_ENDPOINT}/delete-offer/${offer._id}`,
                { withCredentials: true }
            );
            if (res?.data?.success) {
                setOffers((prev) => prev.filter((o) => o._id !== offer._id));
                toast.success("Offer deleted");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Delete failed");
        }
    };

    const copyCode = (code) => {
        navigator.clipboard?.writeText(code);
        toast.success(`Copied "${code}"`);
    };

    return (
        <SkeletonTheme baseColor="#ebe6df" highlightColor="#f7f4ef">
            <div className="w-full min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden flex flex-col bg-[#FAF8F5] text-stone-900 pb-12 lg:pb-0">
                {/* HEADER */}
                <section className="shrink-0 bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-5">
                    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Promotions &amp; Discounts
                            </p>
                            <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-0.5">
                                Offers &amp; Coupon Tokens
                            </h1>
                            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                                Create discount tokens that travelers can choose to apply during booking checkout.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={fetchOffers}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 text-xs sm:text-sm font-semibold shadow-xs self-start sm:self-auto disabled:opacity-60 cursor-pointer"
                        >
                            <RefreshCw size={15} className={loading ? "animate-spin text-teal-700" : ""} />
                            <span>Refresh</span>
                        </button>
                    </div>
                </section>

                {/* MAIN GRID */}
                <div className="flex-1 min-h-0 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* CREATE COUPON FORM */}
                    <form
                        onSubmit={handleCreate}
                        className={`lg:col-span-5 bg-white rounded-3xl border border-stone-200/80 shadow-xs p-5 sm:p-6 space-y-3.5 lg:max-h-full lg:overflow-y-auto ${HIDDEN_SCROLLBAR_CLS}`}
                    >
                        <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                            <Ticket size={17} className="text-teal-700" />
                            <span>Create New Coupon</span>
                        </h2>

                        <div>
                            <label className="block text-xs font-semibold text-stone-600 mb-1">Offer Title *</label>
                            <input type="text" name="title" required value={formData.title} onChange={handleChange} placeholder="e.g. Weekend Escape Special" className={INPUT_CLS} />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-stone-600 mb-1">Coupon Code *</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    name="code"
                                    required
                                    maxLength={20}
                                    value={formData.code}
                                    onChange={handleChange}
                                    placeholder="e.g. ESCAPE15"
                                    className={`${INPUT_CLS} font-mono font-bold uppercase`}
                                />
                                <button
                                    type="button"
                                    onClick={generateRandomCode}
                                    className="px-3.5 h-10 rounded-xl bg-[#F6F3EE] hover:bg-teal-50 border border-stone-200 text-teal-800 text-xs font-bold shrink-0 cursor-pointer"
                                >
                                    Generate
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-stone-600 mb-1">Discount Type</label>
                                <select name="discountType" value={formData.discountType} onChange={handleChange} className={`${INPUT_CLS} cursor-pointer`}>
                                    <option value="PERCENTAGE">Percentage (%)</option>
                                    <option value="FLAT">Flat Amount (₹)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-stone-600 mb-1">
                                    {formData.discountType === "PERCENTAGE" ? "Discount (%) *" : "Discount (₹) *"}
                                </label>
                                <div className="relative">
                                    {formData.discountType === "PERCENTAGE" ? (
                                        <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700" />
                                    ) : (
                                        <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700" />
                                    )}
                                    <input
                                        type="number"
                                        name="discountValue"
                                        required
                                        min={1}
                                        max={formData.discountType === "PERCENTAGE" ? 100 : undefined}
                                        value={formData.discountValue}
                                        onChange={handleChange}
                                        placeholder={formData.discountType === "PERCENTAGE" ? "15" : "1500"}
                                        className={`${INPUT_CLS} pl-8`}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-stone-600 mb-1">Min Booking (₹)</label>
                                <input type="number" name="minOrderAmount" min={0} value={formData.minOrderAmount} onChange={handleChange} placeholder="0" className={INPUT_CLS} />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-stone-600 mb-1">
                                    Max Discount Cap (₹)
                                </label>
                                <input
                                    type="number"
                                    name="maxDiscountAmount"
                                    min={0}
                                    disabled={formData.discountType === "FLAT"}
                                    value={formData.maxDiscountAmount}
                                    onChange={handleChange}
                                    placeholder={formData.discountType === "FLAT" ? "N/A" : "Optional"}
                                    className={`${INPUT_CLS} disabled:opacity-50`}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-stone-600 mb-1">Valid Until *</label>
                                <input type="date" name="validUntil" required value={formData.validUntil} onChange={handleChange} className={INPUT_CLS} />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-stone-600 mb-1">Usage Limit</label>
                                <input type="number" name="usageLimit" min={1} value={formData.usageLimit} onChange={handleChange} placeholder="Unlimited" className={INPUT_CLS} />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-stone-600 mb-1">Short Description</label>
                            <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="e.g. Save 15% on family & group packages" className={INPUT_CLS} />
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full h-11 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-sm shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                        >
                            <Plus size={16} />
                            <span>{saving ? "Creating..." : "Publish Offer Token"}</span>
                        </button>
                    </form>

                    {/* SCROLLABLE OFFERS LIST PANEL (EXACTLY 4 COUPONS VISIBLE BEFORE SCROLL) */}
                    <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden flex flex-col">
                        {/* Panel Header */}
                        <div className="shrink-0 px-6 py-4 bg-[#F6F3EE]/70 border-b border-stone-200/80 flex items-center justify-between">
                            <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                                <Sparkles size={16} className="text-teal-700" />
                                <span>Published Offers</span>
                            </h2>
                            {loading ? (
                                <Skeleton width={76} height={22} borderRadius={999} />
                            ) : (
                                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
                                    {offers.length} {offers.length === 1 ? "Coupon" : "Coupons"}
                                </span>
                            )}
                        </div>

                        {/* 4 cards (4 × 124px = 496px) + 3 gaps (3 × 12px = 36px) + pt-4 (16px) + pb-3 (12px) = 560px */}
                        <div className={`max-h-140 pt-4 pb-3 px-4 sm:px-5 space-y-3 overflow-y-auto ${HIDDEN_SCROLLBAR_CLS}`}>
                            {loading &&
                                Array.from({ length: 4 }).map((_, idx) => <OfferCardSkeleton key={idx} />)}

                            {!loading && offers.length === 0 && (
                                <div className="py-12 text-center">
                                    <Sparkles size={26} className="mx-auto text-teal-700 mb-2" />
                                    <p className="font-bold text-stone-900">No offers created yet</p>
                                    <p className="text-xs text-stone-500 mt-1">
                                        Create your first coupon token on the left for users to apply at checkout.
                                    </p>
                                </div>
                            )}

                            {!loading &&
                                offers.map((offer) => {
                                    const expired = new Date(offer.validUntil) < new Date();
                                    return (
                                        <div
                                            key={offer._id}
                                            className="sm:h-31 bg-[#FAF8F5] hover:bg-white rounded-2xl border border-stone-200/80 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                                        >
                                            <div className="space-y-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => copyCode(offer.code)}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-teal-50 border border-dashed border-teal-600/50 text-teal-900 font-mono text-xs font-bold cursor-pointer hover:bg-teal-100"
                                                    >
                                                        <span>{offer.code}</span>
                                                        <Copy size={12} />
                                                    </button>

                                                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                                                        {offer.discountType === "PERCENTAGE"
                                                            ? `${offer.discountValue}% OFF`
                                                            : `₹${offer.discountValue.toLocaleString("en-IN")} OFF`}
                                                    </span>

                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${expired
                                                            ? "bg-rose-50 text-rose-700"
                                                            : offer.isActive
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-stone-100 text-stone-500"
                                                            }`}
                                                    >
                                                        {expired ? "Expired" : offer.isActive ? "Active" : "Paused"}
                                                    </span>
                                                </div>

                                                <p className="font-bold text-stone-900 text-sm truncate">{offer.title}</p>
                                                {offer.description && (
                                                    <p className="text-xs text-stone-500 line-clamp-1">{offer.description}</p>
                                                )}

                                                <div className="flex flex-wrap gap-3 text-[11px] text-stone-400">
                                                    <span>
                                                        Min order: ₹{Number(offer.minOrderAmount || 0).toLocaleString("en-IN")}
                                                    </span>
                                                    {offer.maxDiscountAmount && (
                                                        <span>
                                                            Max cap: ₹{Number(offer.maxDiscountAmount).toLocaleString("en-IN")}
                                                        </span>
                                                    )}
                                                    <span className="inline-flex items-center gap-1">
                                                        <Calendar size={11} />
                                                        Expires {new Date(offer.validUntil).toLocaleDateString("en-IN")}
                                                    </span>
                                                    <span>
                                                        Used: {offer.usedCount}
                                                        {offer.usageLimit ? ` / ${offer.usageLimit}` : ""}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleActive(offer)}
                                                    className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600 text-xs font-semibold text-stone-700 cursor-pointer"
                                                >
                                                    {offer.isActive ? "Pause" : "Activate"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(offer)}
                                                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition cursor-pointer"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                </div>
            </div>
        </SkeletonTheme>
    );
};

export default ManageOffers;