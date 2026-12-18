import axios from "axios";
import { toast } from "sonner";
import { useCallback, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { setPackages, setLoading } from "../redux/packageSlice";

const useGetAllPackage = () => {
    const dispatch = useDispatch();
    const hasFetched = useRef(false);

    const fetchPackages = useCallback(async () => {
        try {
            dispatch(setLoading(true));

            const response = await axios.get(`${import.meta.env.VITE_PACKAGE_ENDPOINT}/get-packages`);

            if (response?.data?.success) {
                dispatch(setPackages(response.data.packages));
                // toast.success(response?.data?.message || "Packages fetched successfully");
            }
        } catch (error) {
            // toast.error(error.response?.data?.message || "Failed to fetch packages");
            console.error("Fetch all packages error:", error);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;
        fetchPackages();
    }, [fetchPackages]);

    return { refetch: fetchPackages };
};

export default useGetAllPackage;