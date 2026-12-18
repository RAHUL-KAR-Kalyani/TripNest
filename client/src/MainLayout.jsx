import { Outlet, useLocation } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import Sidebar from "./components/extra/Sidebar";
import Navbar from "./components/extra/Navbar";
import Footer from "./components/extra/Footer";

const MainLayout = () => {
    const { user } = useSelector((store) => store.auth);
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const showSidebar = Boolean(user) && user?.role?.toLowerCase() !== "visitor";

    const toggleSidebar = useCallback(() => {
        setSidebarOpen((prev) => !prev);
    }, []);

    const closeSidebar = useCallback(() => {
        setSidebarOpen(false);
    }, []);

    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname, showSidebar]);

    useEffect(() => {
        document.body.style.overflow = showSidebar && sidebarOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [showSidebar, sidebarOpen]);

    useEffect(() => {
        if (!showSidebar || !sidebarOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setSidebarOpen(false);
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [showSidebar, sidebarOpen]);

    return (
        <div className="min-h-screen w-full flex flex-col overflow-x-hidden bg-[#FAF8F5]">

            <Navbar toggleSidebar={showSidebar ? toggleSidebar : null} isSidebarOpen={showSidebar && sidebarOpen} closeSidebar={closeSidebar}/>

            {showSidebar && sidebarOpen && (
                <div onClick={closeSidebar} className="fixed inset-0 top-16 z-30 bg-stone-900/40 backdrop-blur-xs md:hidden"/>
            )}

            <div className="flex flex-1 w-full pt-16 relative">

                {showSidebar && (
                    <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}/>
                )}

                <main className={`min-w-0 max-w-full flex-1 basis-0 flex flex-col transition-[margin] duration-300 ${showSidebar ? "md:ml-64" : ""}`}>
                    <div className="flex-1 min-w-0">
                        <Outlet />
                    </div>
                </main>

            </div>

            <Footer />

        </div>
    );
};

export default MainLayout;