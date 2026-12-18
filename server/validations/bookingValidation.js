const { z } = require("zod");

const createBookingSchema = z.object({
    packageId: z.string().trim().min(1, "Package ID is required"),

    travelDate: z.coerce
        .date({ invalid_type_error: "Valid travel date is required" })
        .refine((date) => date > new Date(), {
            message: "Travel date must be in the future",
        }),

    numberOfTravelers: z.coerce
        .number()
        .int()
        .min(1, "At least 1 traveler is required"),

    contactDetails: z.object({
        fullName: z.string().trim().min(2, "Full name is required"),
        email: z.string().trim().email("Valid email is required"),
        phone: z.string().trim().min(7, "Valid phone number is required"),
    }),

    specialRequests: z.string().trim().max(500).optional().default(""),

    paymentMethod: z.enum(["Online", "Pay Later"]).optional().default("Online"),

    couponCode: z
        .string()
        .trim()
        .nullable()
        .optional()
        .transform((val) => (val ? val.toUpperCase() : null)),
});

const adminUpdateBookingSchema = z.object({
    travelDate: z.coerce
        .date({ invalid_type_error: "Valid travel date is required" })
        .optional(),

    numberOfTravelers: z.coerce
        .number()
        .int()
        .min(1, "At least 1 traveler is required")
        .optional(),

    bookingStatus: z.enum(["Pending", "Confirmed", "Cancelled"]).optional(),

    paymentStatus: z
        .enum(["Pending", "Paid", "Failed", "Refunded"])
        .optional(),

    paymentMethod: z.enum(["Online", "Pay Later"]).optional(),

    isPaymentVerified: z.boolean().optional(),

    contactDetails: z
        .object({
            fullName: z.string().trim().min(2, "Full name is required"),
            email: z.string().trim().email("Valid email is required"),
            phone: z.string().trim().min(7, "Valid phone number is required"),
        })
        .optional(),

    specialRequests: z.string().trim().max(500).optional(),

    cancellationReason: z.string().trim().max(500).optional(),
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
});

const updateBookingStatusSchema = z.object({
    bookingStatus: z.enum(["Pending", "Confirmed", "Cancelled"]).optional(),
    paymentStatus: z.enum(["Pending", "Paid", "Failed", "Refunded"]).optional(),
    cancellationReason: z.string().trim().optional(),
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one status field is required",
});

module.exports = { createBookingSchema, adminUpdateBookingSchema, updateBookingStatusSchema };