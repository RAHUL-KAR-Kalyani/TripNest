import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const GuestRoute = () => {
    const { user } = useSelector((store) => store.auth);

    if (user) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default GuestRoute;