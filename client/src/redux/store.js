import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import destinationReducer from "./destinationSlice"
import itineraryReducer from "./itinerarySlice"
import packageReducer from "./packageSlice"
import tourTypeReducer from "./tourTypeSlice"
import bookingReducer from "./bookingSlice"
import visitorReducer from "./visitorSlice"

export const store = configureStore({
    reducer: {
        auth: authReducer,
        destination: destinationReducer,
        itinerary: itineraryReducer,
        package: packageReducer,
        tourType: tourTypeReducer,
        booking: bookingReducer,
        visitor:visitorReducer
    },
    // devTools: import.meta.env.MODE == "production", // do it to hide redux store variable in production
    // devTools: import.meta.env.MODE !== "development",   // do it to hide redux store variable in development


})