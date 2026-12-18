const dashboardService = require("../services/dashboardService");

const getAdminDashboardStats = async (req, res) => {
    try {
        const { expenseRatio } = req.query;
        const stats = await dashboardService.getAdminDashboardStatsService(
            expenseRatio
        );

        return res.status(200).json({
            success: true,
            message: "Dashboard analytics fetched successfully",
            stats,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch dashboard analytics",
        });
    }
};

module.exports = {
    getAdminDashboardStats,
};