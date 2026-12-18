import axios from "axios";
import { toast } from "sonner";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import {
    setSelectedPackage,
    setLoading,
} from "../redux/packageSlice";

const useGetPackageById = (id) => {
    const dispatch = useDispatch();

    useEffect(() => {
        if (!id) return;

        const fetchPackageById = async () => {
            try {
                dispatch(setLoading(true));
                const response = await axios.get(`${import.meta.env.VITE_PACKAGE_ENDPOINT}/get-package/${id}`);

                if (response?.data?.success) {
                    dispatch(setSelectedPackage(response.data.package));
                }
            } catch (error) {
                // toast.error(error.response?.data?.message || "Failed to fetch package details");
                console.error("Error fetching package:", error);
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchPackageById();

        return () => {
            dispatch(setSelectedPackage(null));
        };
    }, [id, dispatch]);
};

export default useGetPackageById;
