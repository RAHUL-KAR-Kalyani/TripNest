// import { createSlice } from "@reduxjs/toolkit";

// const authSlice = createSlice({
//     name: 'auth',
//     initialState: {
//         loading: false,
//         user: null
//     },
//     reducers: {
//         setLoading: (state, action) => {
//             state.loading = action.payload;
//         },
//         setUser: (state, action) => {
//             state.user = action.payload;
//         }
//     }
// })

// export const { setLoading, setUser } = authSlice.actions;
// export default authSlice.reducer;


import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",

    initialState: {
        loading: false,
        initializing: true,
        user: null,
    },

    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setUser: (state, action) => {
            state.user = action.payload;
        },

        setInitializing: (state, action) => {
            state.initializing = action.payload;
        },
    },
});

export const { setLoading, setUser, setInitializing } = authSlice.actions;

export default authSlice.reducer;