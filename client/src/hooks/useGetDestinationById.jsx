import axios from "axios";
import { toast } from "sonner";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

import {
    setSelectedDestination,
    setDetailsLoading,
} from "../redux/destinationSlice";

const useGetDestinationById = (id) => {
    const dispatch = useDispatch();

    useEffect(() => {
        if (!id) return;

        const controller = new AbortController();

        const fetchDestinationById = async () => {
            try {
                dispatch(setDetailsLoading(true));
                dispatch(setSelectedDestination(null));

                const response = await axios.get(`${import.meta.env.VITE_DESTINATION_ENDPOINT}/get-destination/${id}`, { signal: controller.signal });

                if (response?.data?.success) {
                    dispatch(setSelectedDestination(response.data.destination));
                }
                
            } catch (error) {
                if (error.code === "ERR_CANCELED") return;
                console.error("Error fetching destination:", error);
                // toast.error(error.response?.data?.message ||"Failed to fetch destination details");

            } finally {
                if (!controller.signal.aborted) {
                    dispatch(setDetailsLoading(false));
                }
            }
        };

        fetchDestinationById();

        return () => {
            controller.abort();
        };
    }, [id, dispatch]);
};

export default useGetDestinationById;