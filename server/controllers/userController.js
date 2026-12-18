const crypto = require("crypto");
const bcrypt = require("bcrypt");
const userService = require("../services/userService");
const { sendResetPasswordEmail } = require("../utils/sendResetPasswordEmail");


const registerController = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;
        await userService.registerService({ name, email, password, phone, role });

        return res.status(201).json({
            success: true,
            message: `${role} registered successfully`
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });

    }
};


const loginController = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        const { user, token } = await userService.loginService({ email, password, role });

        return res.status(200).cookie("token", token,
            { maxAge: 1 * 24 * 60 * 60 * 1000, httpOnly: true, secure: true, sameSite: "none" })
            .json({
                message: `Welcome ${user.name}!`,
                success: true,
                user,
                token
            });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });

    }
};


const profileController = async (req, res) => {
    try {
        const userId = req.user._id; // Use authenticated user ID
        const userProfile = await userService.profileService(userId);

        return res.status(200).json({
            success: true,
            message: "Profile retrieved",
            user: userProfile // Standardized to "user"
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


const updateProfileController = async (req, res) => {
    try {
        const userId = req.user._id;

        const { name, email, password, phone, country, gender, dateOfBirth, address, passportNumber, aadharNumber } = req.body;

        const updatedUser = await userService.updateProfileService({ userId, name, email, password, phone, country, gender, dateOfBirth, address, passportNumber, aadharNumber });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};



const updatePasswordController = async (req, res) => {
    try {

        // console.log("Auth user:", req.user);
        // console.log("User ID:", req.user._id);

        const userId = req.user._id;
        const { currentPassword, newPassword } = req.body;

        await userService.updatePasswordService({ userId, currentPassword, newPassword });

        return res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


const logoutController = async (req, res) => {
    try {
        res.clearCookie("token", { httpOnly: true, secure: true, sameSite: "none" });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            success: false
        });
    }
};


const getAllVisitorsController = async (req, res) => {
    try {
        const visitors = await userService.getAllVisitorsService();

        return res.status(200).json({
            success: true,
            message: "Visitors fetched successfully",
            totalVisitors: visitors.length,
            visitors,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch visitors",
        });
    }
};




const forgotPasswordController = async (req, res) => {
    try {
        const email = req.body?.email?.trim().toLowerCase();
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const result = await userService.forgotPasswordService(email);

        return res.status(200).json({
            success: true,
            message: result.message,
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send password reset email right now.",
        });
    }
};

const resetPasswordController = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long",
            });
        }

        await userService.resetPasswordService({ token, password });

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please sign in.",
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode === 400
                ? error.message
                : "Failed to reset password",
        });
    }
};

module.exports = {
    registerController,
    loginController,
    profileController,
    updateProfileController,
    updatePasswordController,
    logoutController,
    getAllVisitorsController,
    forgotPasswordController,
    resetPasswordController,
};
