import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler } from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { Package, MapPin, Ticket, IndianRupee, TrendingUp, TrendingDown, Wallet, ArrowRight, RefreshCw, SlidersHorizontal, Layers, Compass } from "lucide-react";

import useGetAllDestination from "../hooks/useGetAllDestination";
import useGetAllPackage from "../hooks/useGetAllPackage";
import useGetAllItinerary from "../hooks/useGetAllItinerary";
import useGetAllTourType from "../hooks/useGetAllTourType";
import useGetAllBookings from "../hooks/useGetAllBookings";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);


const legendSpacingPlugin = {
    id: "legendSpacing",
    beforeInit(chart) {
        if (!chart?.legend?.fit) return;
        const originalFit = chart.legend.fit;
        chart.legend.fit = function fit() {
            originalFit.bind(chart.legend)();
            this.height += 18;
        };
    },
};


const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatINR = (val) => `₹${Math.round(Number(val) || 0).toLocaleString("en-IN")}`;

const createScaleOptions = (horizontal = false, showLegend = true) => ({
    indexAxis: horizontal ? "y" : "x",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: showLegend
            ? { position: "top", labels: { usePointStyle: true, boxWidth: 8, padding: 24, font: { size: 12, weight: "600" }, color: "#44403c" } }
            : { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx?.dataset?.label || ""}: ${formatINR(ctx?.raw)}` } },
    },
    scales: {
        x: {
            beginAtZero: horizontal,
            grid: { display: horizontal, color: "#f5f5f4" },
            ticks: { color: "#78716c", font: { size: 11 }, ...(horizontal && { callback: formatINR }) },
        },
        y: {
            beginAtZero: !horizontal,
            grid: { display: !horizontal, color: "#f5f5f4" },
            ticks: { color: horizontal ? "#292524" : "#78716c", font: { size: 11, weight: horizontal ? "600" : "400" }, ...(!horizontal && { callback: formatINR }) },
        },
    },
});

const AdminDashboard = () => {
    useGetAllDestination();
    useGetAllPackage();
    useGetAllItinerary();
    useGetAllTourType();
    const { refetch: refetchBookings } = useGetAllBookings() || {};

    const destinations = useSelector((store) => store?.destination?.destinations) || [];
    const packages = useSelector((store) => store?.package?.packages) || [];
    const itinerarySlice = useSelector((store) => store?.itinerary);
    const tourTypes = useSelector((store) => store?.tourType?.tourTypes) || [];
    const bookings = useSelector((store) => store?.booking?.bookings) || [];
    const bookingsLoading = Boolean(useSelector((store) => store?.booking?.loading));

    const itineraries = itinerarySlice?.itineraries || itinerarySlice?.itinerary || [];
    const [expenseRatio, setExpenseRatio] = useState(65);

    useEffect(() => {
        document.title = "Admin Analytics Dashboard | TripNest";
    }, []);

    // Single-pass aggregation with full optional chaining
    const dashboard = useMemo(() => {
        const now = new Date();
        const buckets = Array.from({ length: 6 }, (_, idx) => {
            const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
            return {
                key: `${d.getFullYear()}-${d.getMonth()}`,
                label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
                income: 0,
                revenue: 0,
            };
        });

        const bucketMap = new Map(buckets.map((b) => [b.key, b]));
        const pkgLookup = new Map(packages.filter((p) => p?._id).map((p) => [p._id, p]));
        const typeTotals = Object.fromEntries(tourTypes.filter((t) => t?.name).map((t) => [t.name, 0]));
        const topPkgMap = new Map();

        let confirmed = 0, pending = 0, cancelled = 0, travelers = 0, totalIncome = 0, totalRevenue = 0;

        bookings.forEach((b) => {
            if (!b) return;

            if (b?.bookingStatus === "Confirmed") confirmed++;
            else if (b?.bookingStatus === "Pending") pending++;
            else if (b?.bookingStatus === "Cancelled") cancelled++;

            const rawDate = b?.createdAt || b?.travelDate;
            const refDate = rawDate ? new Date(rawDate) : null;
            const bucket = refDate && !Number.isNaN(refDate.getTime()) ? bucketMap.get(`${refDate.getFullYear()}-${refDate.getMonth()}`) : null;

            if (b?.bookingStatus === "Cancelled") return;

            const amt = Number(b?.totalAmount) || 0;
            const pax = Number(b?.numberOfTravelers) || 0;
            const isPaid = b?.paymentStatus === "Paid";

            totalIncome += amt;
            travelers += pax;
            if (isPaid) totalRevenue += amt;

            if (bucket) {
                bucket.income += amt;
                if (isPaid) bucket.revenue += amt;
            }

            const pkgObj = b?.package && typeof b.package === "object" ? b.package : pkgLookup.get(b?.package);
            const fullPkg = (pkgObj?._id && pkgLookup.get(pkgObj._id)) || pkgObj;
            const typeName = fullPkg?.tourType?.name || "Other";
            typeTotals[typeName] = (typeTotals[typeName] || 0) + amt;

            if (pkgObj?._id) {
                const entry = topPkgMap.get(pkgObj._id) || {
                    id: pkgObj._id,
                    name: pkgObj?.name || "Unnamed Package",
                    location: pkgObj?.location || "Curated Destination",
                    bookingsCount: 0,
                    travelers: 0,
                    revenue: 0,
                };
                entry.bookingsCount += 1;
                entry.travelers += pax;
                entry.revenue += amt;
                topPkgMap.set(pkgObj._id, entry);
            }
        });

        const ratio = expenseRatio / 100;
        const totalExpenses = Math.round(totalRevenue * ratio);
        const netProfit = totalRevenue - totalExpenses;
        const sortedTypes = Object.entries(typeTotals).sort((a, b) => b[1] - a[1]);

        return {
            totalIncome,
            totalRevenue,
            pendingReceivables: Math.max(0, totalIncome - totalRevenue),
            totalExpenses,
            netProfit,
            profitMargin: totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : "0.0",
            travelers,
            confirmed,
            pending,
            cancelled,
            totalPackages: packages.length,
            activePackages: packages.filter((p) => p?.isActive !== false).length,
            totalDestinations: destinations.length,
            activeDestinations: destinations.filter((d) => d?.isActive !== false).length,
            totalBookings: bookings.length,
            totalItineraries: Array.isArray(itineraries) ? itineraries.length : 0,
            totalTourTypes: tourTypes.length,
            monthly: buckets.map((b) => {
                const expenses = Math.round((b?.revenue || 0) * ratio);
                return { ...b, expenses, profit: (b?.revenue || 0) - expenses };
            }),
            tourTypes: {
                labels: sortedTypes.length ? sortedTypes.map(([k]) => k) : ["No Data"],
                values: sortedTypes.length ? sortedTypes.map(([, v]) => v) : [0],
            },
            topPackages: Array.from(topPkgMap.values())
                .sort((a, b) => (b?.revenue || 0) - (a?.revenue || 0))
                .slice(0, 5),
        };
    }, [bookings, packages, destinations, itineraries, tourTypes, expenseRatio]);

    const financialCards = [
        { label: "Total Gross Income", value: formatINR(dashboard?.totalIncome), sub: `Includes ${formatINR(dashboard?.pendingReceivables)} pending`, color: "text-stone-900", iconBg: "bg-amber-50 text-amber-600", Icon: Wallet },
        { label: "Realized Revenue (Paid)", value: formatINR(dashboard?.totalRevenue), sub: `Paid across ${dashboard?.travelers ?? 0} travelers`, color: "text-teal-800", iconBg: "bg-teal-50 text-teal-700", Icon: IndianRupee },
        { label: `Est. Expenses (${expenseRatio}%)`, value: formatINR(dashboard?.totalExpenses), sub: "Stays, transport, guides & ops", color: "text-rose-600", iconBg: "bg-rose-50 text-rose-600", Icon: TrendingDown },
        { label: "Net Profit", value: formatINR(dashboard?.netProfit), sub: `${dashboard?.profitMargin ?? "0.0"}% Net Margin on paid revenue`, color: "text-emerald-700", iconBg: "bg-emerald-50 text-emerald-700", Icon: TrendingUp },
    ];

    const inventoryCards = [
        { label: "Total Packages", value: dashboard?.totalPackages ?? 0, sub: `${dashboard?.activePackages ?? 0} active`, iconBg: "bg-teal-50 text-teal-700", Icon: Package },
        { label: "Total Destinations", value: dashboard?.totalDestinations ?? 0, sub: `${dashboard?.activeDestinations ?? 0} active regions`, iconBg: "bg-amber-50 text-amber-600", Icon: MapPin },
        { label: "Total Bookings", value: dashboard?.totalBookings ?? 0, sub: `${dashboard?.confirmed ?? 0} confirmed · ${dashboard?.pending ?? 0} pending`, iconBg: "bg-indigo-50 text-indigo-600", Icon: Ticket },
        { label: "Itineraries & Types", value: `${dashboard?.totalItineraries ?? 0} plans`, sub: `${dashboard?.totalTourTypes ?? 0} tour categories`, iconBg: "bg-stone-100 text-stone-700", Icon: Layers },
    ];

    const monthlyList = dashboard?.monthly;
    const monthLabels = monthlyList.map((m) => m?.label);
    const topPackagesList = dashboard?.topPackages;

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-stone-900 pb-16">
            {/* HEADER */}
            <section className="bg-[#F6F3EE] border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-8">
                <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Executive Overview
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1">
                            TripNest Analytics &amp; Financials
                        </h1>
                        <p className="text-sm text-stone-500 mt-1">
                            Real-time performance across destinations, packages, bookings, revenue, expenses, and net profit.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => refetchBookings?.()}
                            disabled={bookingsLoading}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-teal-600/40 text-stone-700 hover:text-teal-700 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
                        >
                            <RefreshCw size={15} className={bookingsLoading ? "animate-spin text-teal-700" : ""} />
                            <span>Sync Data</span>
                        </button>

                        <Link
                            to="/admin/bookings"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition"
                        >
                            <span>Manage Bookings</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </div>
            </section>

            <div className="w-full px-4 sm:px-6 lg:px-8 pt-7 space-y-7">
                {/* FINANCIAL KPI CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {financialCards.map(({ label, value, sub, color, iconBg, Icon }) => (
                        <div key={label} className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">{label}</span>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
                                    <Icon size={19} />
                                </div>
                            </div>
                            <p className={`text-2xl sm:text-3xl font-bold mt-3 ${color}`}>{value}</p>
                            <p className="text-xs text-stone-500 mt-1.5">{sub}</p>
                        </div>
                    ))}
                </div>

                {/* INVENTORY & OPERATIONS KPI STRIP */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {inventoryCards.map(({ to, label, value, sub, iconBg, Icon }) => {
                        const Wrapper = to ? Link : "div";
                        return (
                            <Wrapper
                                key={label}
                                {...(to ? { to } : {})}
                                className={`p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3.5 transition hover:border-teal-600/40`}
                            >
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                                    <Icon size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-stone-500">{label}</p>
                                    <p className="text-xl font-bold text-stone-900">{value}</p>
                                    <p className="text-[11px] text-stone-500 font-medium">{sub}</p>
                                </div>
                            </Wrapper>
                        );
                    })}
                </div>

                {/* EXPENSE RATIO SIMULATOR */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                            <SlidersHorizontal size={17} />
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Operational Expense Ratio Model</p>
                            <p className="text-xs text-stone-500">
                                Vendor &amp; ops share: {expenseRatio}% expense / {100 - expenseRatio}% profit margin.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-72">
                        <input type="range" min={30} max={90} step={5} value={expenseRatio} onChange={(e) => setExpenseRatio(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                        <span className="px-2.5 py-1 rounded-lg bg-[#F6F3EE] border border-stone-200 text-xs font-bold text-stone-800 shrink-0">
                            {expenseRatio}%
                        </span>
                    </div>
                </div>

                {/* MAIN CHARTS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            6-Month Financial Breakdown
                        </h2>
                        <p className="text-base font-bold text-stone-900 mt-1 mb-5">
                            Income, Realized Revenue, Expenses &amp; Net Profit
                        </p>
                        <div className="h-80 w-full">
                            <Bar options={createScaleOptions(false, true)}
                                data={{
                                    labels: monthLabels,
                                    datasets: [
                                        { label: " Gross Income", data: monthlyList.map((m) => m?.income ?? 0), backgroundColor: "rgba(252, 211, 77, 0.85)", borderColor: "#f59e0b", borderWidth: 1, borderRadius: 6 },
                                        { label: " Realized Revenue", data: monthlyList.map((m) => m?.revenue ?? 0), backgroundColor: "rgba(15, 118, 110, 0.9)", borderColor: "#0f766e", borderWidth: 1, borderRadius: 6 },
                                        { label: " Expenses", data: monthlyList.map((m) => m?.expenses ?? 0), backgroundColor: "rgba(244, 63, 94, 0.75)", borderColor: "#e11d48", borderWidth: 1, borderRadius: 6 },
                                        { label: " Net Profit", data: monthlyList.map((m) => m?.profit ?? 0), backgroundColor: "rgba(16, 185, 129, 0.85)", borderColor: "#059669", borderWidth: 1, borderRadius: 6 },
                                    ],
                                }}
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6 flex flex-col justify-between">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Booking Status
                            </h2>
                            <p className="text-base font-bold text-stone-900 mt-1">Reservation Health</p>
                        </div>

                        <div className="h-60 w-full my-4">
                            <Doughnut
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    cutout: "68%",
                                    plugins: { legend: { position: "bottom", labels: { usePointStyle: true, padding: 16, font: { size: 12, weight: "600" }, color: "#44403c" } } },
                                }}
                                data={{
                                    labels: ["Confirmed", "Pending", "Cancelled"],
                                    datasets: [{ data: [dashboard?.confirmed ?? 0, dashboard?.pending ?? 0, dashboard?.cancelled ?? 0], backgroundColor: ["#10b981", "#f59e0b", "#f43f5e"], borderColor: "#ffffff", borderWidth: 3 }],
                                }}
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-stone-100 text-center text-xs">
                            {[
                                { label: "Confirmed", count: dashboard?.confirmed ?? 0, style: "bg-emerald-50/70 text-emerald-700" },
                                { label: "Pending", count: dashboard?.pending ?? 0, style: "bg-amber-50/70 text-amber-700" },
                                { label: "Cancelled", count: dashboard?.cancelled ?? 0, style: "bg-rose-50/70 text-rose-700" },
                            ].map((s) => (
                                <div key={s.label} className={`p-2 rounded-xl ${s.style.split(" ")[0]}`}>
                                    <p className={`font-bold text-sm ${s.style.split(" ")[1]}`}>{s.count}</p>
                                    <p className="text-stone-500">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* PROFIT TREND & CATEGORY BREAKDOWN */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Profitability Curve
                        </h2>
                        <p className="text-base font-bold text-stone-900 mt-1 mb-4">Monthly Net Profit Trajectory</p>
                        <div className="h-64 w-full">
                            <Line options={createScaleOptions(false, false)}
                                data={{
                                    labels: monthLabels,
                                    datasets: [{
                                        label: "Net Profit",
                                        data: monthlyList.map((m) => m?.profit ?? 0),
                                        borderColor: "#0f766e",
                                        backgroundColor: "rgba(15, 118, 110, 0.12)",
                                        pointBackgroundColor: "#fcd34d",
                                        pointBorderColor: "#0f766e",
                                        pointBorderWidth: 2,
                                        pointRadius: 4,
                                        tension: 0.35,
                                        fill: true,
                                    }],
                                }}
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-6 bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Category Performance
                        </h2>
                        <p className="text-base font-bold text-stone-900 mt-1 mb-4">Booked Income by Tour Type</p>
                        <div className="h-64 w-full">
                            <Bar options={createScaleOptions(true, false)}
                                data={{
                                    labels: dashboard?.tourTypes?.labels || ["No Data"],
                                    datasets: [{
                                        label: "Booked Income",
                                        data: dashboard?.tourTypes?.values || [0],
                                        backgroundColor: ["#0f766e", "#0d9488", "#14b8a6", "#f59e0b", "#6366f1"],
                                        borderRadius: 8,
                                    }],
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* TOP PERFORMING PACKAGES TABLE */}
                <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                    <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Package Leaderboard
                            </h2>
                            <p className="text-base font-bold text-stone-900 mt-0.5">Top Revenue-Generating Packages</p>
                        </div>
                        <Link to="/packages" className="text-xs font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1">
                            <span>View All Packages</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {topPackagesList.length === 0 ? (
                        <div className="p-10 text-center text-sm text-stone-500">
                            <Compass size={26} className="mx-auto text-teal-700 mb-2" />
                            No active booking data available yet to rank packages.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F6F3EE] border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                        <th className="py-3 px-6">Package</th>
                                        <th className="py-3 px-4">Bookings</th>
                                        <th className="py-3 px-4">Travelers</th>
                                        <th className="py-3 px-4">Booked Income</th>
                                        <th className="py-3 px-4">Est. Expenses</th>
                                        <th className="py-3 px-6 text-right">Est. Profit</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100 text-sm">
                                    {topPackagesList.map((item, idx) => {
                                        const rev = Number(item?.revenue) || 0;
                                        const pkgExpense = Math.round(rev * (expenseRatio / 100));
                                        return (
                                            <tr key={item?.id || idx} className="hover:bg-[#FAF8F5]/80 transition-colors">
                                                <td className="py-3.5 px-6">
                                                    <Link to={`/package/${item?.id}`} className="font-bold text-stone-900 hover:text-teal-700 transition">
                                                        {item?.name || "Unnamed Package"}
                                                    </Link>
                                                    <p className="text-xs text-stone-400 capitalize">{item?.location || "Curated Destination"}</p>
                                                </td>
                                                <td className="py-3.5 px-4 font-semibold text-stone-700">{item?.bookingsCount ?? 0}</td>
                                                <td className="py-3.5 px-4 text-stone-600">{item?.travelers ?? 0}</td>
                                                <td className="py-3.5 px-4 font-bold text-stone-900">{formatINR(rev)}</td>
                                                <td className="py-3.5 px-4 text-rose-600 font-medium">{formatINR(pkgExpense)}</td>
                                                <td className="py-3.5 px-6 text-right font-bold text-emerald-700">{formatINR(rev - pkgExpense)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;