const packageModel = require("../models/packageModel");
const destinationModel = require("../models/destinationModel");
const itineraryModel = require("../models/itineraryModel");
const tourTypeModel = require("../models/tourTypeModel");
const bookingModel = require("../models/bookingModel");

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const getAdminDashboardStatsService = async (rawExpenseRatio = 65) => {
    const parsedRatio = Number(rawExpenseRatio);
    const expenseRatio = Number.isFinite(parsedRatio) ? Math.min(Math.max(parsedRatio, 0), 100) : 65;

    const packageCollection = packageModel.collection.name;

    // Start of the 6-month window (5 months ago -> current month)
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [totalPackages, activePackagesCount, totalDestinations, activeDestinationsCount, totalItineraries, allTourTypes, bookingFacets] = await Promise.all([
        packageModel.countDocuments(),
        packageModel.countDocuments({ isActive: { $ne: false } }),
        destinationModel.countDocuments(),
        destinationModel.countDocuments({ isActive: { $ne: false } }),
        itineraryModel.countDocuments(),
        tourTypeModel.find().select("name").lean(),
        bookingModel.aggregate([
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalBookings: { $sum: 1 },
                                confirmedCount: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$bookingStatus", "Confirmed"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                pendingCount: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$bookingStatus", "Pending"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                cancelledCount: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$bookingStatus", "Cancelled"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                totalTravelers: {
                                    $sum: {
                                        $cond: [
                                            { $ne: ["$bookingStatus", "Cancelled"] },
                                            { $ifNull: ["$numberOfTravelers", 0] },
                                            0,
                                        ],
                                    },
                                },
                                totalIncome: {
                                    $sum: {
                                        $cond: [
                                            { $ne: ["$bookingStatus", "Cancelled"] },
                                            { $ifNull: ["$totalAmount", 0] },
                                            0,
                                        ],
                                    },
                                },
                                totalRevenue: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $and: [
                                                    { $ne: ["$bookingStatus", "Cancelled"] },
                                                    { $eq: ["$paymentStatus", "Paid"] },
                                                ],
                                            },
                                            { $ifNull: ["$totalAmount", 0] },
                                            0,
                                        ],
                                    },
                                },
                                refundedAmount: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$paymentStatus", "Refunded"] },
                                            { $ifNull: ["$totalAmount", 0] },
                                            0,
                                        ],
                                    },
                                },
                            },
                        },
                    ],

                    monthly: [
                        {
                            $match: {
                                createdAt: { $gte: sixMonthsAgo },
                            },
                        },
                        {
                            $group: {
                                _id: {
                                    year: { $year: "$createdAt" },
                                    month: { $month: "$createdAt" },
                                },
                                bookingsCount: { $sum: 1 },
                                income: {
                                    $sum: {
                                        $cond: [
                                            { $ne: ["$bookingStatus", "Cancelled"] },
                                            { $ifNull: ["$totalAmount", 0] },
                                            0,
                                        ],
                                    },
                                },
                                revenue: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $and: [
                                                    { $ne: ["$bookingStatus", "Cancelled"] },
                                                    { $eq: ["$paymentStatus", "Paid"] },
                                                ],
                                            },
                                            { $ifNull: ["$totalAmount", 0] },
                                            0,
                                        ],
                                    },
                                },
                            },
                        },
                    ],

                    byTourType: [
                        {
                            $match: {
                                bookingStatus: { $ne: "Cancelled" },
                            },
                        },
                        {
                            $lookup: {
                                from: packageCollection,
                                localField: "package",
                                foreignField: "_id",
                                as: "pkg",
                            },
                        },
                        {
                            $unwind: {
                                path: "$pkg",
                                preserveNullAndEmptyArrays: true,
                            },
                        },
                        {
                            $group: {
                                _id: "$pkg.tourType",
                                income: { $sum: { $ifNull: ["$totalAmount", 0] } },
                            },
                        },
                    ],

                    topPackages: [
                        {
                            $match: {
                                bookingStatus: { $ne: "Cancelled" },
                            },
                        },
                        {
                            $group: {
                                _id: "$package",
                                bookingsCount: { $sum: 1 },
                                travelers: { $sum: { $ifNull: ["$numberOfTravelers", 0] } },
                                revenue: { $sum: { $ifNull: ["$totalAmount", 0] } },
                            },
                        },
                        { $sort: { revenue: -1 } },
                        { $limit: 5 },
                        {
                            $lookup: {
                                from: packageCollection,
                                localField: "_id",
                                foreignField: "_id",
                                as: "pkg",
                            },
                        },
                        {
                            $unwind: {
                                path: "$pkg",
                                preserveNullAndEmptyArrays: true,
                            },
                        },
                    ],
                },
            },
        ]),
    ]);

    const rawSummary = bookingFacets[0]?.summary?.[0] || { totalBookings: 0, confirmedCount: 0, pendingCount: 0, cancelledCount: 0, totalTravelers: 0, totalIncome: 0, totalRevenue: 0, refundedAmount: 0 };

    const pendingReceivables = Math.max(0, rawSummary.totalIncome - rawSummary.totalRevenue);
    const totalExpenses = Math.round(rawSummary.totalRevenue * (expenseRatio / 100));
    const netProfit = rawSummary.totalRevenue - totalExpenses;
    const profitMargin = rawSummary.totalRevenue > 0 ? Number(((netProfit / rawSummary.totalRevenue) * 100).toFixed(1)) : 0;

    const monthlyLookup = new Map((bookingFacets[0]?.monthly || []).map((m) => [`${m._id.year}-${m._id.month}`, m]));

    const monthlySeries = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = d.getFullYear();
        const monthIndex = d.getMonth(); // 0-based
        const found = monthlyLookup.get(`${year}-${monthIndex + 1}`);

        const income = found?.income || 0;
        const revenue = found?.revenue || 0;
        const expenses = Math.round(revenue * (expenseRatio / 100));
        const profit = revenue - expenses;

        monthlySeries.push({
            label: `${MONTH_NAMES[monthIndex]} ${String(year).slice(-2)}`,
            bookingsCount: found?.bookingsCount || 0,
            income,
            revenue,
            expenses,
            profit,
        });
    }

    const tourTypeNameMap = new Map(
        allTourTypes.map((tt) => [tt._id.toString(), tt.name])
    );
    const tourTypeTotals = {};
    allTourTypes.forEach((tt) => {
        tourTypeTotals[tt.name] = 0;
    });

    (bookingFacets[0]?.byTourType || []).forEach((entry) => {
        const name = entry._id ? tourTypeNameMap.get(entry._id.toString()) || "Other" : "Uncategorized";
        tourTypeTotals[name] = (tourTypeTotals[name] || 0) + entry.income;
    });

    const sortedCategories = Object.entries(tourTypeTotals).sort(
        (a, b) => b[1] - a[1]
    );

    const tourTypeBreakdown = {
        labels: sortedCategories.map(([name]) => name),
        values: sortedCategories.map(([, value]) => value),
    };

    const topPackages = (bookingFacets[0]?.topPackages || []).map((item) => {
        const expenses = Math.round(item.revenue * (expenseRatio / 100));
        return {
            id: item._id,
            name: item.pkg?.name || "Deleted Package",
            location: item.pkg?.location || "Curated Destination",
            bookingsCount: item.bookingsCount,
            travelers: item.travelers,
            revenue: item.revenue,
            expenses,
            profit: item.revenue - expenses,
        };
    });

    return {
        expenseRatio,
        overview: {
            totalPackages,
            activePackagesCount,
            totalDestinations,
            activeDestinationsCount,
            totalItineraries,
            totalTourTypes: allTourTypes.length,
            totalBookings: rawSummary.totalBookings,
            confirmedCount: rawSummary.confirmedCount,
            pendingCount: rawSummary.pendingCount,
            cancelledCount: rawSummary.cancelledCount,
            totalTravelers: rawSummary.totalTravelers,
            totalIncome: rawSummary.totalIncome,
            totalRevenue: rawSummary.totalRevenue,
            pendingReceivables,
            refundedAmount: rawSummary.refundedAmount,
            totalExpenses,
            netProfit,
            profitMargin,
        },
        monthlySeries,
        tourTypeBreakdown,
        topPackages,
    };
};





module.exports = {
    getAdminDashboardStatsService,
};