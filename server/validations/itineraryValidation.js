
const { z } = require("zod");

const hasUniqueDays = (days) => {
    const dayNumbers = days.map((d) => d.day);
    return new Set(dayNumbers).size === dayNumbers.length;
};

const dayPlanSchema = z.object({
    day: z.coerce
        .number()
        .int()
        .min(1, "Day must be at least 1"),

    title: z
        .string()
        .trim()
        .min(2, "Day title must be at least 2 characters"),

    description: z
        .string()
        .trim()
        .min(10, "Description must be at least 10 characters"),

    activities: z
        .array(z.string().trim().min(1, "Activity cannot be empty"))
        .optional()
        .default([]),

    meals: z
        .array(z.string().trim().min(1, "Meal cannot be empty"))
        .optional()
        .default([]),

    accommodation: z
        .string()
        .trim()
        .optional()
        .default(""),
});

const createItinerarySchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Itinerary title must be at least 2 characters"),

    days: z
        .array(dayPlanSchema)
        .min(1, "At least 1 day is required")
        .refine(hasUniqueDays, {
            message: "Duplicate day numbers are not allowed in the same itinerary",
        }),
});

const updateItinerarySchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Itinerary title must be at least 2 characters")
        .optional(),

    days: z
        .array(dayPlanSchema)
        .min(1, "At least 1 day is required")
        .refine(hasUniqueDays, {
            message: "Duplicate day numbers are not allowed in the same itinerary",
        })
        .optional(),
})
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required to update",
    });

module.exports = { createItinerarySchema, updateItinerarySchema };