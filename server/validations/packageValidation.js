const { z } = require("zod");

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const nullableObjectIdSchema = z.preprocess(
    (val) => (val === "" ? null : val),
    objectIdSchema.nullable().optional()
);

const durationSchema = z.object({
    days: z.number().int().min(1, "Days must be at least 1"),
    nights: z.number().int().min(0, "Nights cannot be negative"),
});

const createPackageSchema = z.object({
    name: z.string().trim().min(2, "Package name must be at least 2 characters"),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    destination: objectIdSchema,
    tourType: nullableObjectIdSchema,
    itinerary: objectIdSchema,
    location: z.string().trim().optional(),
    duration: durationSchema,
    price: z.number().min(0, "Price cannot be negative"),
    discountedPrice: z.number().min(0).nullable().optional(),
    maxGroupSize: z.number().int().min(1).optional().default(10),
    images: z
        .array(z.string().trim().min(1, "Image URL cannot be empty"))
        .min(1, "At least one image is required"),
    highlights: z.array(z.string().trim().min(1)).optional().default([]),
    inclusions: z.array(z.string().trim().min(1)).optional().default([]),
    exclusions: z.array(z.string().trim().min(1)).optional().default([]),
    isFeatured: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
}).refine(
    (data) =>
        data.discountedPrice == null || data.discountedPrice <= data.price,
    {
        message: "Discounted price cannot be greater than regular price",
        path: ["discountedPrice"],
    }
);

const updatePackageSchema = z.object({
    name: z.string().trim().min(2, "Package name must be at least 2 characters").optional(),
    description: z.string().trim().min(10, "Description must be at least 10 characters").optional(),
    destination: objectIdSchema.optional(),
    tourType: nullableObjectIdSchema,
    itinerary: objectIdSchema.optional(),
    location: z.string().trim().optional(),
    duration: durationSchema.optional(),
    price: z.number().min(0, "Price cannot be negative").optional(),
    discountedPrice: z.number().min(0).nullable().optional(),
    maxGroupSize: z.number().int().min(1).optional(),
    images: z
        .array(z.string().trim().min(1, "Image URL cannot be empty"))
        .min(1, "At least one image is required")
        .optional(),
    highlights: z.array(z.string().trim().min(1)).optional(),
    inclusions: z.array(z.string().trim().min(1)).optional(),
    exclusions: z.array(z.string().trim().min(1)).optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
});

module.exports = { createPackageSchema, updatePackageSchema };