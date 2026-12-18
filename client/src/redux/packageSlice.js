
import { createSlice } from "@reduxjs/toolkit";

const packageSlice = createSlice({
    name: "package",

    initialState: {
        loading: false,
        packages: [],
        selectedPackage: null,
        searchPackageByName: "",
    },

    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setPackages: (state, action) => {
            state.packages = action.payload;
        },

        setSelectedPackage: (state, action) => {
            state.selectedPackage = action.payload;
        },

        setSearchPackageByName: (state, action) => {
            state.searchPackageByName = action.payload;
        },

        createPackage: (state, action) => {
            state.packages.unshift(action.payload);
        },

        updatePackage: (state, action) => {
            const updatedPackage = action.payload;

            const index = state.packages.findIndex(
                (packageItem) => packageItem._id === updatedPackage._id
            );

            if (index !== -1) {
                state.packages[index] = updatedPackage;
            }

            if (state.selectedPackage?._id === updatedPackage._id) {
                state.selectedPackage = updatedPackage;
            }
        },

        deletePackage: (state, action) => {
            const packageId = action.payload;

            state.packages = state.packages.filter(
                (packageItem) => packageItem._id !== packageId
            );

            if (state.selectedPackage?._id === packageId) {
                state.selectedPackage = null;
            }
        },
    },
});

export const {
    setLoading,
    setPackages,
    setSelectedPackage,
    setSearchPackageByName,
    createPackage,
    updatePackage,
    deletePackage,
} = packageSlice.actions;

export default packageSlice.reducer;
