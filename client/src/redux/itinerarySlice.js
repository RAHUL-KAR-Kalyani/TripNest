
import { createSlice } from "@reduxjs/toolkit";

const itinerarySlice = createSlice({
    name: "itinerary",

    initialState: {
        loading: false,
        itineraries: [],
        selectedItinerary: "",
        searchItineraryByName: "",
    },

    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setItineraries: (state, action) => {
            state.itineraries = action.payload;
        },

        setSelectedItinerary: (state, action) => {
            state.selectedItinerary = action.payload;
        },

        setSearchItineraryByName: (state, action) => {
            state.searchItineraryByName = action.payload;
        },

        createItinerary: (state, action) => {
            state.itineraries.unshift(action.payload);
        },

        updateItinerary: (state, action) => {
            const updatedItinerary = action.payload;

            const index = state.itineraries.findIndex(
                (itinerary) => itinerary._id === updatedItinerary._id
            );

            if (index !== -1) {
                state.itineraries[index] = updatedItinerary;
            }

            if (state.selectedItinerary?._id === updatedItinerary._id) {
                state.selectedItinerary = updatedItinerary;
            }
        },

        deleteItinerary: (state, action) => {
            state.itineraries = state.itineraries.filter(
                (itinerary) => itinerary._id !== action.payload
            );

            if (state.selectedItinerary?._id === action.payload) {
                state.selectedItinerary = "";
            }
        },
    },
});

export const {
    setLoading,
    setItineraries,
    setSelectedItinerary,
    setSearchItineraryByName,
    createItinerary,
    updateItinerary,
    deleteItinerary,
} = itinerarySlice.actions;

export default itinerarySlice.reducer;
