const { z } = require("zod");

const optionalNullableNumber = (minVal = 0) =>
    z.preprocess(
        (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
        z.number().min(minVal).nullable().optional()
    );

const createOfferSchema = z.object({
    title: z.string().trim().min(2, "Offer title must be at least 2 characters"),
    code: z.string().trim()
        .min(3, "Coupon code must be at least 3 characters")
        .max(20, "Coupon code cannot exceed 20 characters")
        .transform((val) => val.toUpperCase()),
    description: z.string().trim().max(250).optional().default(""),
    discountType: z.enum(["PERCENTAGE", "FLAT"]),
    discountValue: z.coerce.number().positive("Discount value must be greater than 0"),
    maxDiscountAmount: optionalNullableNumber(0),
    minOrderAmount: z.preprocess(
        (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
        z.number().min(0).optional().default(0)
    ),
    validFrom: z.preprocess((val) => (!val ? new Date() : val), z.coerce.date()),
    validUntil: z.coerce.date({ invalid_type_error: "Valid expiry date is required" }),
    usageLimit: optionalNullableNumber(1),
    isActive: z.boolean().optional().default(true),
})
    .refine(
        (data) => data.discountType !== "PERCENTAGE" || data.discountValue <= 100,
        {
            message: "Percentage discount cannot exceed 100%",
            path: ["discountValue"],
        }
    )
    .refine((data) => data.validUntil >= data.validFrom, {
        message: "Expiry date must be on or after the start date",
        path: ["validUntil"],
    });

const updateOfferSchema = z.object({
    title: z.string().trim().min(2).optional(),
    description: z.string().trim().max(250).optional(),
    discountType: z.enum(["PERCENTAGE", "FLAT"]).optional(),
    discountValue: z.coerce.number().positive().optional(),
    maxDiscountAmount: optionalNullableNumber(0),
    minOrderAmount: z.coerce.number().min(0).optional(),
    validUntil: z.coerce.date().optional(),
    usageLimit: optionalNullableNumber(1),
    isActive: z.boolean().optional(),
})
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required to update",
    });

const applyOfferSchema = z.object({
    code: z.string().trim().min(1, "Coupon code is required"),
    orderAmount: z.coerce.number().min(0, "Invalid booking amount"),
});

module.exports = { createOfferSchema, updateOfferSchema, applyOfferSchema };