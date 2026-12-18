const { z } = require("zod");

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid tour type ID");

const createDestinationSchema = z.object({
    name: z.string().trim().min(2, "Destination name must be at least 2 characters"),
    tourType: objectIdSchema.optional(),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    image: z.string().trim().min(1, "Image is required"),
    states: z.array(z.string().trim().min(1, "State name cannot be empty")).optional().default([]),
    isActive: z.boolean().optional().default(true),
});

const updateDestinationSchema = z.object({
    name: z.string().trim().min(2, "Destination name must be at least 2 characters").optional(),
    tourType: objectIdSchema.optional(),
    description: z.string().trim().min(10, "Description must be at least 10 characters").optional(),
    image: z.string().trim().min(1, "Image is required").optional(),
    states: z.array(z.string().trim().min(1, "State name cannot be empty")).optional(),
    isActive: z.boolean().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field is required to update" }
);

module.exports = { createDestinationSchema, updateDestinationSchema };
