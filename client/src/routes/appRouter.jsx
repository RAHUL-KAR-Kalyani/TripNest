import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import MainLayout from "../MainLayout";

// Guest pages
const Login = lazy(() => import("../pages/Login"));
const Signup = lazy(() => import("../pages/Signup"));

// Public pages
const LandingPage = lazy(() => import("../components/extra/LandingPage"));
const Destinations = lazy(() => import("../components/destination/Destinations"));
const DestinationDetails = lazy(() => import("../components/destination/DestinationDeatils"));
const Packages = lazy(() => import("../components/package/Packages"));
const PackageDetails = lazy(() => import("../components/package/PackageDetails"));
const About = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));

// Authenticated pages
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Profile = lazy(() => import("../pages/Profile"));
const MyBookings = lazy(() => import("../components/bookings/MyBookings"));
const BookingPage = lazy(() => import("../components/bookings/BookingPage"));

// Admin pages
const AdminDashboard = lazy(() => import("../pages/AdminDashboard"));
const ManageBookings = lazy(() => import("../admin/ManageBookings"));
const Visitors = lazy(() => import("../pages/Visitors"));
const AddTourType = lazy(() => import("../admin/AddTourType"));
const TourType = lazy(() => import("../admin/TourType"));
const AddDestination = lazy(() => import("../admin/AddDestination"));
const AddPackage = lazy(() => import("../admin/AddPackage"));
const AddItinerary = lazy(() => import("../admin/AddItinerary"));
const ManageOffers = lazy(() => import("../admin/ManageOffers"));
const Itinerary = lazy(() => import("../admin/Itinerary"));
const ManagePackages = lazy(() => import("../admin/ManagePackages"));
const EditPackage = lazy(() => import("../admin/EditPackage"));
const ManageDestinations = lazy(() => import("../admin/ManageDestinations"));
const EditDestination = lazy(() => import("../admin/EditDestination"));

const appRouter = createBrowserRouter([
    // 1. GUEST-ONLY ROUTES (No Navbar/Sidebar)
    {
        element: <GuestRoute />,
        children: [
            { path: "/login", element: <Login /> },
            { path: "/signup", element: <Signup /> },
        ],
    },

    // 2. MAIN WEBSITE (With Navbar & conditional Sidebar)
    {
        element: <MainLayout />,
        children: [
            // Public Exploration Routes
            { path: "/", element: <LandingPage /> },
            { path: "/home", element: <Navigate to="/" replace /> },
            { path: "/destinations", element: <Destinations /> },
            { path: "/destination/:id", element: <DestinationDetails /> },
            { path: "/packages", element: <Packages /> },
            { path: "/package/:id", element: <PackageDetails /> },
            { path: "/about", element: <About /> },
            { path: "/contact", element: <Contact /> },
            { path: "/forgot-password", element: <ForgotPassword /> },
            { path: "/reset-password/:token", element: <ResetPassword /> },

            // Authenticated Routes (Any logged-in user)
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "/dashboard", element: <Dashboard /> },
                    { path: "/profile", element: <Profile /> },
                    { path: "/settings", element: <Profile /> },
                    { path: "/bookings", element: <MyBookings /> },
                    { path: "/book/:id", element: <BookingPage /> },
                ],
            },

            // Role-Restricted Routes (Admin & Employee only)
            {
                element: <ProtectedRoute allowedRoles={["Admin", "Employee"]} />,
                children: [
                    { path: "/admin", element: <AdminDashboard /> },
                    { path: "/admin/bookings", element: <ManageBookings /> },
                    { path: "/admin/visitors", element: <Visitors /> },
                    { path: "/admin/add-tour-type", element: <AddTourType /> },
                    { path: "/admin/tour-type", element: <TourType /> },
                    { path: "/admin/add-destination", element: <AddDestination /> },
                    { path: "/admin/add-package", element: <AddPackage /> },
                    { path: "/admin/add-itinerary", element: <AddItinerary /> },
                    { path: "/admin/itinerary", element: <Itinerary /> },
                    { path: "/admin/add-offer", element: <ManageOffers /> },
                    { path: "/admin/manage-packages", element: <ManagePackages /> },
                    { path: "/admin/edit-package/:id", element: <EditPackage /> },
                    { path: "/admin/manage-destinations", element: <ManageDestinations /> },
                    { path: "/admin/edit-destination/:id", element: <EditDestination /> },

                    // { path: "/add-package", element: <AddPackage /> },
                ],
            },
        ],
    },

    // 3. FALLBACK
    {
        path: "*",
        element: <Navigate to="/" replace />,
    },
]);

export default appRouter;