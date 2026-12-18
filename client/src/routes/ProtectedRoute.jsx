import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, initializing } = useSelector((store) => store.auth);
    const location = useLocation();

    // Wait until authentication initialization finishes
    if (initializing) {
        return <div>Loading...</div>;
    }

    // Not logged in → redirect to login and remember requested URL
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role restriction check
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;