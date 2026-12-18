import { useEffect, useCallback } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import {
    setVisitors,
    setTotalVisitors,
    setLoading,
} from "../redux/visitorSlice";

const useGetAllVisitor = () => {
    const dispatch = useDispatch();

    const fetchAllVisitors = useCallback(async () => {
        try {
            dispatch(setLoading(true));

            const res = await axios.get(`${import.meta.env.VITE_USER_ENDPOINT}/visitors`, { withCredentials: true });

            if (res?.data?.success) {
                const list = res?.data?.visitors || [];
                dispatch(setVisitors(list));
                dispatch(setTotalVisitors(res?.data?.totalVisitors ?? list.length));
            }
        } catch (error) {
            // toast.error(error?.response?.data?.message || "Failed to fetch visitors");
            console.error("Fetch all visitors error:", error);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        fetchAllVisitors();
    }, [fetchAllVisitors]);

    return { refetch: fetchAllVisitors };
};

export default useGetAllVisitor;