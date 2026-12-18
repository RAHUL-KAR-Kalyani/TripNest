// const itineraryModel = require("../models/itineraryModel");
// const packageModel = require("../models/packageModel");

// // Reusable application error
// const createError = (message, statusCode) => {
//     const error = new Error(message);
//     error.statusCode = statusCode;
//     return error;
// };

// // CREATE ITINERARY
// const createItineraryService = async (data) => {
//     const existingItinerary = await itineraryModel.exists({
//         title: data.title,
//         day: data.day,
//     });

//     if (existingItinerary) {
//         throw createError("An itinerary for this title and day already exists", 409);
//     }

//     return itineraryModel.create(data);
// };

// // GET ALL ITINERARIES
// const getAllItinerariesService = async () => {
//     return itineraryModel.find().sort({ createdAt: -1 }).lean();
// };

// // GET ITINERARY BY ID
// const getItineraryByIdService = async (id) => {
//     const itinerary = await itineraryModel.findById(id).lean();
//     if (!itinerary) {
//         throw createError("Itinerary not found", 404);
//     }

//     return itinerary;
// };

// // UPDATE ITINERARY
// const updateItineraryService = async (id, data) => {
//     const itinerary = await itineraryModel.findById(id);

//     if (!itinerary) {
//         throw createError("Itinerary not found", 404);
//     }

//     const finalTitle = data.title ?? itinerary.title;
//     const finalDay = data.day ?? itinerary.day;

//     // Check uniqueness only when title or day changes
//     if (finalTitle !== itinerary.title || finalDay !== itinerary.day) {
//         const existingItinerary = await itineraryModel.exists({ title: finalTitle, day: finalDay, _id: { $ne: id } });
//         if (existingItinerary) {
//             throw createError("An itinerary for this title and day already exists", 409);
//         }
//     }

//     Object.assign(itinerary, data);
//     return itinerary.save();
// };

// // DELETE ITINERARY
// const deleteItineraryService = async (id) => {

//     const itinerary = await itineraryModel.findById(id);
//     if (!itinerary) {
//         throw createError("Itinerary not found", 404);
//     }

//     // Prevent deletion when a package references this itinerary
//     const packageExists = await packageModel.exists({itinerary: id});
//     if (packageExists) {
//         throw createError("Cannot delete this itinerary because a package is using it", 409);
//     }

//     await itineraryModel.deleteOne({ _id: id });

//     return itinerary;
// };

// module.exports = { createItineraryService, getAllItinerariesService, getItineraryByIdService, updateItineraryService, deleteItineraryService };



const itineraryModel = require("../models/itineraryModel");
const packageModel = require("../models/packageModel");

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// CREATE ITINERARY (with 1 or all N days)
const createItineraryService = async (data) => {
    const existingItinerary = await itineraryModel.exists({
        title: data.title.trim(),
    });

    if (existingItinerary) {
        throw createError("An itinerary with this title already exists", 409);
    }

    return itineraryModel.create(data);
};

// GET ALL ITINERARIES
const getAllItinerariesService = async () => {
    return itineraryModel.find().sort({ createdAt: -1 }).lean();
};

// GET ITINERARY BY ID
const getItineraryByIdService = async (id) => {
    const itinerary = await itineraryModel.findById(id).lean();
    if (!itinerary) {
        throw createError("Itinerary not found", 404);
    }

    return itinerary;
};

// UPDATE ITINERARY
const updateItineraryService = async (id, data) => {
    const itinerary = await itineraryModel.findById(id);

    if (!itinerary) {
        throw createError("Itinerary not found", 404);
    }

    if (data.title && data.title.trim() !== itinerary.title) {
        const existingItinerary = await itineraryModel.exists({
            title: data.title.trim(),
            _id: { $ne: id },
        });
        if (existingItinerary) {
            throw createError("An itinerary with this title already exists", 409);
        }
    }

    if (data.title !== undefined) itinerary.title = data.title;
    if (data.days !== undefined) itinerary.days = data.days;

    return itinerary.save();
};

// OPTIONAL: ADD OR REPLACE A SINGLE DAY IN AN EXISTING ITINERARY
const upsertDayInItineraryService = async (id, dayData) => {
    const itinerary = await itineraryModel.findById(id);

    if (!itinerary) {
        throw createError("Itinerary not found", 404);
    }

    const existingIndex = itinerary.days.findIndex((d) => d.day === dayData.day);
    if (existingIndex > -1) {
        itinerary.days[existingIndex] = dayData;
    } else {
        itinerary.days.push(dayData);
    }

    return itinerary.save();
};

// DELETE ITINERARY
const deleteItineraryService = async (id) => {
    const itinerary = await itineraryModel.findById(id);
    if (!itinerary) {
        throw createError("Itinerary not found", 404);
    }

    const packageExists = await packageModel.exists({ itinerary: id });
    if (packageExists) {
        throw createError("Cannot delete this itinerary because a package is using it", 409);
    }

    await itineraryModel.deleteOne({ _id: id });

    return itinerary;
};

module.exports = {
    createItineraryService,
    getAllItinerariesService,
    getItineraryByIdService,
    updateItineraryService,
    upsertDayInItineraryService,
    deleteItineraryService,
};