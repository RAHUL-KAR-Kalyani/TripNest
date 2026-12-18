import { createSlice } from "@reduxjs/toolkit";

const destinationSlice = createSlice({
    name: "destination",

    initialState: {
        loading: false,
        detailsLoading: false,
        destinations: [],
        searchDestinationByName: "",
        selectedDestination: null,
    },

    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setDestinations: (state, action) => {
            state.destinations = action.payload;
        },

        setDetailsLoading: (state, action) => {
            state.detailsLoading = action.payload;
        },

        clearSelectedDestination: (state) => {
            state.selectedDestination = null;
        },

        setSearchDestinationByName: (state, action) => {
            state.searchDestinationByName = action.payload;
        },

        setSelectedDestination: (state, action) => {
            state.selectedDestination = action.payload;
        },

        createDestination: (state, action) => {
            state.destinations.unshift(action.payload);
        },

        updateDestination: (state, action) => {
            const updatedDestination = action.payload;

            const index = state.destinations.findIndex((destination) => destination._id === updatedDestination._id);

            if (index !== -1) {
                state.destinations[index] = updatedDestination;
            }
        },

        deleteDestination: (state, action) => {
            state.destinations = state.destinations.filter((destination) => destination._id !== action.payload);
        },
    },
});

export const {
    setLoading,
    setDetailsLoading,
    setDestinations,
    setSearchDestinationByName,
    setSelectedDestination,
    clearSelectedDestination,
    createDestination,
    updateDestination,
    deleteDestination,
} = destinationSlice.actions;

export default destinationSlice.reducer;
