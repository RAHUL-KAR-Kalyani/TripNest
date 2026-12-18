const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const crypto = require("crypto");
const userModel = require("../models/userModel");
const bookingModel = require("../models/bookingModel");
const { sendResetPasswordEmail } = require("../utils/sendResetPasswordEmail");

const registerService = async ({ name, email, password, phone, role }) => {

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
        throw new Error("User already exists");
    }
    // Allow only one Admin account
    if (role.toLowerCase() === "admin") {
        const existingAdmin = await userModel.findOne({ role: "Admin" });

        if (existingAdmin) {
            throw new Error("Admin already exists. Only one Admin account is allowed.");
        }
    }

    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.SALT));
    const user = await userModel.create({ name, email, password: hashedPassword, phone, role });

    return user;
};


const loginService = async ({ email, password, role }) => {

    let user = await userModel.findOne({ email });
    if (!user) {
        throw new Error("Incorrect email");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error("Incorrect password");
    }

    if (role.toLowerCase() !== user.role.toLowerCase()) {
        throw new Error("Role mismatch! Please select the correct role");
    }

    const tokenData = { userId: user._id };
    const token = jwt.sign(tokenData, process.env.SECRET_KEY, { expiresIn: "1d" });

    user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    return { user, token };
};


const profileService = async (userId) => {
    const userProfile = await userModel.findById(userId).select("-password");
    if (!userProfile) {
        throw new Error("User not found");
    }
    return userProfile;
};



const updateProfileService = async ({ userId, name, email, password, phone, country, gender, dateOfBirth, address, passportNumber, aadharNumber }) => {

    const user = await userModel.findById(userId);
    if (!user) {
        throw new Error("User not found");
    }

    // Check email uniqueness
    if (email !== undefined && email.trim() !== user.email) {
        const existingUser = await userModel.findOne({
            email: email.trim(),
            _id: { $ne: userId }
        });

        if (existingUser) {
            throw new Error("Email already registered");
        }
        user.email = email.trim();
    }

    // Update basic information
    if (name !== undefined) {
        user.name = name.trim();
    }

    if (phone !== undefined) {
        user.phone = phone.trim();
    }

    // Update password only if provided
    if (password && password.trim() !== "") {
        user.password = await bcrypt.hash(password.trim(), 10);
    }

    // Update additional profile information
    if (country !== undefined) {
        user.country = country;
    }

    if (gender !== undefined && gender !== "") {
        user.gender = gender;
    }

    if (dateOfBirth !== undefined) {
        user.dateOfBirth = dateOfBirth;
    }

    if (address !== undefined) {
        user.address = address.trim();
    }

    if (passportNumber !== undefined) {
        user.passportNumber = passportNumber.trim();
    }

    if (aadharNumber !== undefined) {
        user.aadharNumber = aadharNumber.trim();
    }

    await user.save();

    // Return updated profile without password
    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        country: user.country,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        address: user.address,
        passportNumber: user.passportNumber,
        aadharNumber: user.aadharNumber,
        role: user.role
    };
};



const updatePasswordService = async ({ userId, currentPassword, newPassword }) => {

    const user = await userModel.findById(userId);
    if (!user) {
        throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        throw new Error("Current password is incorrect");
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
        throw new Error("New password must be different from current password");
    }

    const hashedPassword = await bcrypt.hash(newPassword, parseInt(process.env.SALT));
    user.password = hashedPassword;
    await user.save();
    return true;
};


const getAllVisitorsService = async () => {
    const [visitors, bookings] = await Promise.all([userModel.find({ role: "Visitor" }).select("-password").sort({ createdAt: -1 }).lean(), bookingModel.find()
        .select("user bookingCode bookingStatus paymentStatus totalAmount travelDate package")
        .populate("package", "name location")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const bookingsByUser = new Map();

    bookings.forEach((b) => {
        const uid = b?.user?.toString();
        if (!uid) return;
        if (!bookingsByUser.has(uid)) {
            bookingsByUser.set(uid, []);
        }
        bookingsByUser.get(uid).push(b);
    });

    return visitors.map((visitor) => {
        const userBookings = bookingsByUser.get(visitor?._id?.toString()) || [];
        const activeBookings = userBookings.filter((b) => b?.bookingStatus !== "Cancelled");
        const totalSpent = activeBookings.reduce((sum, b) => sum + (Number(b?.totalAmount) || 0), 0);

        return {
            ...visitor,
            totalBookings: userBookings.length,
            totalSpent,
            bookings: userBookings,
        };
    });
};


const forgotPasswordService = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await userModel.findOne({ email: normalizedEmail });

    if (!user) {
        return {
            message: "If an account exists with that email, a reset link has been sent.",
        };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    const frontendUrl = (process.env.FRONTEND_URL).replace(/\/$/, "");

    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    await sendResetPasswordEmail({ email: user.email, name: user.name, resetUrl });

    return {
        message: "Password reset link sent to your email.",
    };
};


const resetPasswordService = async ({ token, password }) => {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await userModel.findOne({ resetPasswordToken: hashedToken, resetPasswordExpires: { $gt: Date.now() } });
    if (!user) {
        const error = new Error("Reset link is invalid or has expired");
        error.statusCode = 400;
        throw error;
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return true;
};

module.exports = { registerService, loginService, profileService, updateProfileService, updatePasswordService, getAllVisitorsService, forgotPasswordService, resetPasswordService };