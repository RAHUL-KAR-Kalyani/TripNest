import { createSlice } from "@reduxjs/toolkit";

const bookingSlice = createSlice({
    name: "booking",
    initialState: {
        bookings: [],
        myBookings: [],
        loading: false,
    },
    reducers: {
        setBookings: (state, action) => {
            state.bookings = action.payload;
        },
        setMyBookings: (state, action) => {
            state.myBookings = action.payload;
        },
        updateBookingInStore: (state, action) => {
            const updated = action.payload;
            state.bookings = state.bookings.map((item) =>
                item._id === updated._id ? updated : item
            );
            state.myBookings = state.myBookings.map((item) =>
                item._id === updated._id ? updated : item
            );
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
});

export const {
    setBookings,
    setMyBookings,
    updateBookingInStore,
    setLoading,
} = bookingSlice.actions;

export default bookingSlice.reducer;