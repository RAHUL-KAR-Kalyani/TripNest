import axios from "axios";
import { toast } from "sonner";
import { useEffect, useRef, useCallback } from "react";
import { useDispatch } from "react-redux";
import { setDestinations, setLoading } from "../redux/destinationSlice";

const useGetAllDestination = () => {
    const dispatch = useDispatch();
    const hasFetched = useRef(false);

    const fetchDestinations = useCallback(async () => {
        try {
            if (setLoading) dispatch(setLoading(true));

            const response = await axios.get(
                `${import.meta.env.VITE_DESTINATION_ENDPOINT}/get-destinations`
            );

            if (response?.data?.success) {
                dispatch(setDestinations(response?.data?.destinations));
            }
        } catch (error) {
            console.error("Error fetching destinations:", error);
            // toast.error(error.response?.data?.message || "Failed to fetch destinations");
        } finally {
            if (setLoading) dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;
        fetchDestinations();
    }, [fetchDestinations]);

    return { refetch: fetchDestinations };
};

export default useGetAllDestination;