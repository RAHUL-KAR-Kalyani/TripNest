import { createSlice } from "@reduxjs/toolkit";

const visitorSlice = createSlice({
    name: "visitor",
    initialState: {
        visitors: [],
        totalVisitors: 0,
        loading: false,
    },
    reducers: {
        setVisitors: (state, action) => {
            state.visitors = action.payload;
        },
        setTotalVisitors: (state, action) => {
            state.totalVisitors = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
});

export const {
    setVisitors,
    setTotalVisitors,
    setLoading,
} = visitorSlice.actions;

export default visitorSlice.reducer;