const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        // select: false
    },
    phone: {
        type: String,
        required: true
    },
    country: {
        type: String,
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Prefer not to say']
    },
    dateOfBirth: {
        type: String,
    },
    address: {
        type: String,
    },
    passportNumber: {
        type: String,
    },
    aadharNumber: {
        type: String,
    },
    role: {
        type: String,
        enum: ['Admin', 'Employee', 'Visitor'],
        required: true
    },
    resetPasswordToken: {
        type: String,
        default: null,
    },
    resetPasswordExpires: {
        type: Date,
        default: null,
    },
}, { timestamps: true });

const userModel = mongoose.model('User', userSchema);

module.exports = userModel;