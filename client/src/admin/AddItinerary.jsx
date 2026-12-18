import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import { CalendarDays, Hotel, Utensils, Compass, Plus, Trash2, X, ArrowLeft, Eye, CheckCircle2, Layers } from "lucide-react";
import useGetAllItinerary from "../hooks/useGetAllItinerary";

const MEALS = ["Breakfast", "Lunch", "Evening Snacks", "Dinner"];
const INPUT_CLS = "w-full h-11 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white";

const newDay = (day = 1) => ({
	id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
	day,
	title: "",
	description: "",
	activities: [],
	meals: [],
	accommodation: "",
	activityInput: "",
});

const resequence = (list) => list.map((item, idx) => ({ ...item, day: idx + 1 }));

const AddItinerary = () => {
	const navigate = useNavigate();
	const { refetch: refetchItineraries } = useGetAllItinerary() || {};
	const itinerarySlice = useSelector((store) => store?.itinerary);
	const existingItineraries = itinerarySlice?.itineraries || itinerarySlice?.itinerary || [];

	const [title, setTitle] = useState("");
	const [days, setDays] = useState(() => [newDay(1)]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		document.title = "Create Itinerary | TripNest Admin";
	}, []);

	const updateDay = (idx, patch) =>
		setDays((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch, day: i + 1 } : d)));

	const addDay = () => setDays((prev) => resequence([...prev, newDay(prev.length + 1)]));

	const removeDay = (idx) => {
		if (days.length > 1) setDays((prev) => resequence(prev.filter((_, i) => i !== idx)));
	};

	const addActivity = (idx) => {
		const target = days?.[idx];
		const val = target?.activityInput?.trim();
		if (!val) return;
		if (target?.activities?.some((a) => a.toLowerCase() === val.toLowerCase())) {
			return toast.error("Activity already added for this day");
		}
		updateDay(idx, { activities: [...(target?.activities || []), val], activityInput: "" });
	};

	const toggleMeal = (idx, meal) => {
		const current = days?.[idx]?.meals || [];
		updateDay(idx, {
			meals: current.includes(meal) ? current.filter((m) => m !== meal) : [...current, meal],
		});
	};

	const handleSubmit = async (e, addAnother = false) => {
		e?.preventDefault?.();

		const trimmedTitle = title.trim();
		if (trimmedTitle.length < 2) return toast.error("Itinerary title must be at least 2 characters");

		const isDuplicate = Array.isArray(existingItineraries) &&
			existingItineraries.some((it) => it?.title?.trim()?.toLowerCase() === trimmedTitle.toLowerCase());
		if (isDuplicate) return toast.error("An itinerary with this title already exists");

		const cleanedDays = days.map((d, idx) => {
			const pending = d?.activityInput?.trim();
			const activities = pending && !d?.activities?.some((a) => a.toLowerCase() === pending.toLowerCase()) ? [...(d?.activities || []), pending] : (d?.activities || []);

			return {
				day: idx + 1,
				title: d?.title?.trim() || "",
				description: d?.description?.trim() || "",
				activities,
				meals: d?.meals || [],
				accommodation: d?.accommodation?.trim() || "",
			};
		});

		for (const d of cleanedDays) {
			if (d.title.length < 2) return toast.error(`Day ${d.day}: Heading must be at least 2 characters`);
			if (d.description.length < 10) return toast.error(`Day ${d.day}: Description must be at least 10 characters`);
		}

		try {
			setLoading(true);
			const res = await axios.post(
				`${import.meta.env.VITE_ITINERARY_ENDPOINT}/create-itinerary`,
				{ title: trimmedTitle, days: cleanedDays },
				{ headers: { "Content-Type": "application/json" }, withCredentials: true }
			);

			if (res?.data?.success) {
				toast.success(res?.data?.message || "Itinerary created successfully");
				await refetchItineraries?.();
				if (addAnother) {
					setTitle("");
					setDays([newDay(1)]);
				} else {
					navigate("/admin/add-package");
				}
			}
		} catch (error) {
			toast.error(error?.response?.data?.message || "Failed to create itinerary");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
			{/* HEADER */}
			<section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-7">
				<div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
					<div>
						<p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
							<span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
							Trip Planning
						</p>
						<h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">Create Day-by-Day Itinerary</h1>
					</div>
					<Link to="/admin/dashboard" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition self-start">
						<ArrowLeft size={15} />
						<span>Back to Dashboard</span>
					</Link>
				</div>
			</section>

			{/* FORM + LIVE PREVIEW */}
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
				<form onSubmit={(e) => handleSubmit(e, false)} className="lg:col-span-8 space-y-6">
					{/* Itinerary Title */}
					<div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-2.5">
						<label className="block text-sm font-bold text-stone-900">Itinerary Title *</label>
						<div className="relative">
							<CalendarDays size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700" />
							<input type="text" required minLength={2} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 5-Day Meghalaya & Kaziranga Adventure Plan" className={`${INPUT_CLS} pl-10`} />
						</div>
					</div>

					{/* Day Cards */}
					{days.map((d, idx) => {
						const dayNum = idx + 1;
						const descLen = d?.description?.trim()?.length || 0;

						return (
							<div key={d.id} className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-5 sm:p-6 space-y-4">
								<div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
									<div className="flex items-center gap-2.5 min-w-0">
										<span className="px-3 py-1 rounded-xl bg-teal-700 text-amber-300 text-xs font-bold shrink-0">Day {dayNum}</span>
										<h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">{d?.title?.trim() || "Day Schedule"}</h3>
									</div>
									{days.length > 1 && (
										<button type="button" onClick={() => removeDay(idx)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white text-xs font-bold transition shrink-0 cursor-pointer">
											<Trash2 size={13} />
											<span>Remove</span>
										</button>
									)}
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
									<div className="sm:col-span-2">
										<label className="block text-xs font-semibold text-stone-600 mb-1">Day No.</label>
										<input type="text" readOnly value={`Day ${dayNum}`} className="w-full h-11 px-3 rounded-xl border border-stone-200 bg-stone-100/80 text-stone-700 text-sm font-bold outline-none cursor-not-allowed" />
									</div>
									<div className="sm:col-span-6">
										<label className="block text-xs font-semibold text-stone-600 mb-1">Day Heading *</label>
										<input type="text" minLength={2} required value={d.title} onChange={(e) => updateDay(idx, { title: e.target.value })} placeholder="e.g. Arrival & Local Sightseeing" className={INPUT_CLS} />
									</div>
									<div className="sm:col-span-4">
										<label className="block text-xs font-semibold text-stone-600 mb-1">Stay / Accommodation</label>
										<div className="relative">
											<Hotel size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700" />
											<input type="text" value={d.accommodation} onChange={(e) => updateDay(idx, { accommodation: e.target.value })} placeholder="e.g. Boutique Resort" className={`${INPUT_CLS} pl-9`} />
										</div>
									</div>
								</div>

								<div>
									<div className="flex justify-between text-xs mb-1">
										<span className="font-semibold text-stone-600">Day Overview &amp; Route *</span>
										<span className={descLen >= 10 ? "text-emerald-700 font-semibold" : "text-stone-400"}>{descLen} / 10 min</span>
									</div>
									<textarea rows={3} required minLength={10} value={d.description} onChange={(e) => updateDay(idx, { description: e.target.value })} placeholder="Describe sightseeing spots, transfers, check-in timings, and evening plans..." className="w-full p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-sm outline-none focus:border-teal-600 focus:bg-white resize-none" />
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
									{/* Activities */}
									<div>
										<label className="text-xs font-semibold text-stone-600 mb-1.5 flex items-center gap-1"><Compass size={13} className="text-teal-700" /> Activities</label>
										<div className="flex gap-2">
											<input
												type="text"
												value={d.activityInput}
												onChange={(e) => updateDay(idx, { activityInput: e.target.value })}
												onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addActivity(idx))}
												placeholder="e.g. Boating at Umiam Lake"
												className="flex-1 h-9 px-3 rounded-xl border border-stone-200 bg-stone-50/70 text-xs sm:text-sm outline-none focus:border-teal-600 focus:bg-white"
											/>
											<button type="button" onClick={() => addActivity(idx)} className="px-3 h-9 rounded-xl bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white text-xs font-bold transition cursor-pointer">Add</button>
										</div>
										{d.activities.length > 0 && (
											<div className="flex flex-wrap gap-1.5 mt-2">
												{d.activities.map((act, aIdx) => (
													<span key={`${act}-${aIdx}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-medium">
														<span>{act}</span>
														<button type="button" onClick={() => updateDay(idx, { activities: d.activities.filter((_, i) => i !== aIdx) })} className="hover:text-rose-600 cursor-pointer"><X size={12} /></button>
													</span>
												))}
											</div>
										)}
									</div>

									{/* Meals */}
									<div>
										<label className="text-xs font-semibold text-stone-600 mb-1.5 flex items-center gap-1"><Utensils size={13} className="text-teal-700" /> Included Meals</label>
										<div className="flex flex-wrap gap-1.5">
											{MEALS.map((meal) => {
												const active = d.meals.includes(meal);
												return (
													<button key={meal} type="button" onClick={() => toggleMeal(idx, meal)} className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${active ? "bg-amber-300 border-amber-400 text-teal-950" : "bg-[#FAF8F5] border-stone-200 text-stone-600 hover:border-teal-600/40"}`}>
														{active ? `✓ ${meal}` : `+ ${meal}`}
													</button>
												);
											})}
										</div>
									</div>
								</div>
							</div>
						);
					})}

					{/* Actions Footer */}
					<div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
						<button type="button" onClick={addDay} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F6F3EE] hover:bg-teal-50 border border-stone-200 hover:border-teal-600/40 text-teal-800 text-xs sm:text-sm font-bold transition cursor-pointer">
							<Plus size={16} />
							<span>Add Day {days.length + 1}</span>
						</button>

						<div className="flex flex-wrap items-center gap-3">
							<button type="button" disabled={loading} onClick={(e) => handleSubmit(e, true)} className="inline-flex items-center gap-2 px-4 h-11 rounded-xl border border-teal-700/30 bg-teal-50/70 hover:bg-teal-50 text-teal-800 font-semibold text-xs sm:text-sm disabled:opacity-60 cursor-pointer">
								<Plus size={15} />
								<span>Save &amp; Add Another</span>
							</button>
							<button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-6 h-11 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-teal-700/20 disabled:opacity-60 cursor-pointer">
								<CheckCircle2 size={16} />
								<span>{loading ? "Saving..." : "Save Itinerary"}</span>
							</button>
						</div>
					</div>
				</form>

				{/* LIVE TIMELINE PREVIEW */}
				<div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
					<div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
						<div className="flex items-center justify-between">
							<span className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-1.5"><Eye size={14} /> Timeline Preview</span>
							<span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-teal-900 text-[11px] font-bold">{days.length} {days.length === 1 ? "Day" : "Days"}</span>
						</div>

						<h2 className="text-base font-bold text-stone-900 border-b border-stone-100 pb-3">{title.trim() || "Untitled Itinerary"}</h2>

						<div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
							{days.map((d, idx) => (
								<div key={d.id} className="relative pl-5 border-l-2 border-teal-600/30 space-y-1">
									<span className="w-2.5 h-2.5 rounded-full bg-teal-700 absolute -left-1.5 top-1" />
									<p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">Day {idx + 1}</p>
									<p className="text-sm font-bold text-stone-900">{d?.title?.trim() || "Day Heading"}</p>
									<p className="text-xs text-stone-500 line-clamp-2">{d?.description?.trim() || "Day overview will appear here..."}</p>
									{(d?.meals?.length > 0 || d?.accommodation?.trim()) && (
										<div className="pt-1 flex flex-wrap gap-1.5 text-[11px]">
											{d?.accommodation?.trim() && <span className="px-2 py-0.5 rounded bg-[#F6F3EE] text-stone-700 font-medium">Stay: {d.accommodation.trim()}</span>}
											{d?.meals?.length > 0 && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">{d.meals.join(", ")}</span>}
										</div>
									)}
								</div>
							))}
						</div>
					</div>

					<div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-5 flex items-center justify-between">
						<span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-2"><Layers size={15} className="text-teal-700" /> Saved Itineraries</span>
						<span className="text-sm font-bold text-teal-800">{Array.isArray(existingItineraries) ? existingItineraries.length : 0}</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default AddItinerary;