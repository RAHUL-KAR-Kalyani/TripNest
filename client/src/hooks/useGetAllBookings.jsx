import { useEffect, useCallback } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { setBookings, setLoading } from "../redux/bookingSlice";

const useGetAllBookings = () => {
    const dispatch = useDispatch();

    const fetchAllBookings = useCallback(async () => {
        try {
            dispatch(setLoading(true));

            const res = await axios.get(`${import.meta.env.VITE_BOOKING_ENDPOINT}/all-bookings`,{ withCredentials: true });

            if (res.data.success) {
                dispatch(setBookings(res.data.bookings));
                // toast.success(res.data.message);
            }
        } catch (error) {
            // toast.error(error.response?.data?.message || "Failed to fetch bookings");
            console.error("Fetch all bookings error:", error);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        fetchAllBookings();
    }, [fetchAllBookings]);

    return { refetch: fetchAllBookings };
};

export default useGetAllBookings;