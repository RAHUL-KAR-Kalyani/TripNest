const { z } = require("zod");

const roleEnum = z.enum(["Admin", "Employee", "Visitor"]);
const staffRoleEnum = z.enum(["Admin", "Employee"]);


const registerSchema = z.object({
    name: z.string().min(2, "Name required"),
    email: z.email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phone: z.string().min(10, "Phone number must be at least 10 characters"),
    role: roleEnum
});


const loginSchema = z.object({
    email: z.email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: roleEnum
});


const updateProfileSchema = z.object({
    name: z.string().min(2, "Name required").optional(),
    email: z.email("Invalid email").optional(),
    phone: z.string().min(10, "Phone number must be at least 10 characters").optional(),
    country: z.string().optional(),
    gender: z.enum(["Male", "Female", "Prefer not to say"]).optional(),
    passportNumber: z.string().optional(),
    aadharNumber: z.string().optional(),
    dateOfBirth: z.string().optional(),
    address: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters").optional()
});


const updatePasswordSchema = z.object({
    currentPassword: z.string().min(6, "Current password must be at least 6 characters"),
    newPassword: z.string().min(6, "New password must be at least 6 characters")
});

const staffRoleSchema = z.object({
    role: staffRoleEnum,
});

module.exports = { registerSchema, loginSchema,updateProfileSchema, updatePasswordSchema,staffRoleSchema };