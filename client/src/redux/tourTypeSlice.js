
import { createSlice } from "@reduxjs/toolkit";

const tourTypeSlice = createSlice({
    name: "tourType",

    initialState: {
        loading: false,
        tourTypes: [],
        selectedTourType: null,
        searchTourTypeByName: "",
    },

    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setTourTypes: (state, action) => {
            state.tourTypes = action.payload;
        },

        setSelectedTourType: (state, action) => {
            state.selectedTourType = action.payload;
        },

        setSearchTourTypeByName: (state, action) => {
            state.searchTourTypeByName = action.payload;
        },

        createTourType: (state, action) => {
            state.tourTypes.unshift(action.payload);
        },

        updateTourType: (state, action) => {
            const updatedTourType = action.payload;

            const index = state.tourTypes.findIndex(
                (tourType) => tourType._id === updatedTourType._id
            );

            if (index !== -1) {
                state.tourTypes[index] = updatedTourType;
            }

            if (state.selectedTourType?._id === updatedTourType._id) {
                state.selectedTourType = updatedTourType;
            }
        },

        deleteTourType: (state, action) => {
            const tourTypeId = action.payload;

            state.tourTypes = state.tourTypes.filter(
                (tourType) => tourType._id !== tourTypeId
            );

            if (state.selectedTourType?._id === tourTypeId) {
                state.selectedTourType = null;
            }
        },
    },
});

export const {
    setLoading,
    setTourTypes,
    setSelectedTourType,
    setSearchTourTypeByName,
    createTourType,
    updateTourType,
    deleteTourType,
} = tourTypeSlice.actions;

export default tourTypeSlice.reducer;
