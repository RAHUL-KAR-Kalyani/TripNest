import React from 'react'
import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'
import {
    LayoutDashboard,
    TreePalm,
    TicketPercent,
    Route,
    Users,
    MapPin,
    Luggage,
    CalendarCheck,
    Info
} from "lucide-react"

const Sidebar = ({ open, setOpen }) => {
    const { user } = useSelector((store) => store.auth)
    const location = useLocation()

    const adminMenuItems = [
        { name: "Dashboard", path: "/admin", icon: <LayoutDashboard size={18} /> },
        { name: "Add Tour Type", path: "/admin/tour-type", icon: <TreePalm size={18} /> },
        { name: "Add Destinations", path: "/admin/add-destination", icon: <MapPin size={18} /> },
        { name: "Add Itinerary", path: "/admin/itinerary", icon: <Route size={18} /> },
        { name: "Add Packages", path: "/admin/add-package", icon: <Luggage size={18} /> },
        { name: "Add Offers", path: "/admin/add-offer", icon: <TicketPercent size={18} /> },
        { name: "Customers", path: "/admin/visitors", icon: <Users size={18} /> },
        { name: "Manage Bookings", path: "/admin/bookings", icon: <CalendarCheck size={18} /> },
        // { name: "Profile", path: "/profile", icon: <User size={18} /> },
    ]

    const visitorMenuItems = [
        { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} /> },
        { name: "Destinations", path: "/destinations", icon: <MapPin size={18} /> },
        { name: "Packages", path: "/packages", icon: <Luggage size={18} /> },
        { name: "Bookings", path: "/bookings", icon: <CalendarCheck size={18} /> },
        { name: "About", path: "/about", icon: <Info size={18} /> },
    ]

    const menuItems =
        user?.role?.toLowerCase() === "visitor" ? visitorMenuItems : adminMenuItems

    return (
        <aside
            className={`fixed top-16 left-0 z-40 md:z-20 h-[calc(100dvh-4rem)] w-64 overflow-y-auto bg-[#F6F3EE] text-stone-700
            shadow-2xl md:shadow-none border-r border-stone-200/80
            transition-transform duration-300 flex flex-col ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        >
            <div className="px-3.5 py-5">
                {/* Role / Section Label */}
                <div className="px-3 mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700">
                        {user?.role || "Menu"}
                    </p>
                </div>

                {/* Navigation Links */}
                <nav className="space-y-1.5">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path

                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                onClick={() => setOpen(false)}
                                className={`
                                    relative flex items-center gap-3
                                    px-4 py-3 rounded-xl text-sm font-semibold
                                    transition-all duration-200 group
                                    ${isActive
                                        ? "bg-linear-to-r from-teal-700 to-teal-600 text-white shadow-md shadow-teal-700/20"
                                        : "text-stone-600 hover:text-teal-800 hover:bg-white/80"
                                    }
                                `}
                            >
                                {isActive && (
                                    <span className="absolute left-0 top-2.5 bottom-2.5 w-1 bg-amber-300 rounded-r-full" />
                                )}

                                <span
                                    className={`transition-colors ${isActive
                                        ? "text-amber-300"
                                        : "text-stone-400 group-hover:text-teal-700"
                                    }`}
                                >
                                    {item.icon}
                                </span>

                                <span>{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>
            </div>

            {/* Subtle Bottom Footer */}
            {/*<div className="p-4 border-t border-stone-200/70">
                <div className="px-3 py-2.5 rounded-xl bg-white/70 border border-stone-200/70 text-xs text-stone-500">
                    <p className="font-semibold text-stone-800">TripNest Portal</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">Explore · Manage · Travel</p>
                </div>
            </div>*/}
        </aside>
    )
}

export default Sidebar