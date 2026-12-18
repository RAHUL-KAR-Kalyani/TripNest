import { useEffect, useCallback } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setTourTypes, setLoading } from "../redux/tourTypeSlice";

const useGetAllTourType = () => {
    const dispatch = useDispatch();

    const fetchAllTourTypes = useCallback(async () => {
        try {
            if (setLoading) dispatch(setLoading(true));

            const res = await axios.get(`${import.meta.env.VITE_TOUR_TYPE_ENDPOINT}/get-tour-types`, { withCredentials: true });

            if (res?.data?.success) {
                dispatch(setTourTypes(res.data.tourTypes || []));
            }
        } catch (error) {
            // toast.success(res?.data?.message || "Tour types fetched successfully");
            console.error("Failed to fetch tour types:", error);
            throw error;
        } finally {
            if (setLoading) dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        fetchAllTourTypes().catch(() => { });
    }, [fetchAllTourTypes]);

    return { refetch: fetchAllTourTypes };
};

export default useGetAllTourType;