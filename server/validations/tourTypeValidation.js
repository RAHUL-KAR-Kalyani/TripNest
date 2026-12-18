const { z } = require("zod");

const createTourTypeSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Tour type name must be at least 2 characters"),

    description: z.string()
        .trim()
        .min(10, "Description must be at least 10 characters"),

    image: z.string()
        .trim()
        .min(1, "Image is required"),

    isActive: z.boolean().optional().default(true),
});

const updateTourTypeSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Tour type name must be at least 2 characters")
        .optional(),

    description: z.string()
        .trim()
        .min(10, "Description must be at least 10 characters")
        .optional(),

    image: z.string()
        .trim()
        .min(1, "Image is required")
        .optional(),

    isActive: z.boolean().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required to update",
    }
);

module.exports = { createTourTypeSchema, updateTourTypeSchema };
