import axios from "axios";
import { toast } from "sonner";
import { useCallback, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { setItineraries, setLoading } from "../redux/itinerarySlice";

const useGetAllItinerary = () => {
    const dispatch = useDispatch();
    const hasFetched = useRef(false);

    const fetchItineraries = useCallback(async () => {
        try {
            dispatch(setLoading(true));
            const response = await axios.get(`${import.meta.env.VITE_ITINERARY_ENDPOINT}/get-itineraries`);

            if (response?.data?.success) {
                dispatch(setItineraries(response.data.itineraries));
            }
        } catch (error) {
            // toast.error(error.response?.data?.message || "Failed to fetch itineraries");
            console.error("Fetch all itineraries error:", error);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;
        fetchItineraries();
    }, [fetchItineraries]);

    return { refetch: fetchItineraries };
};

export default useGetAllItinerary;