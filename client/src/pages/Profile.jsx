import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { toast } from 'sonner';
import { setUser } from '../redux/authSlice';
import { Mail, Phone, Globe, User, Lock, FileCheck, CreditCard, Calendar as CalendarIcon, MapPin, Pencil, Save, X, Eye, EyeOff, ChevronDown, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';

const COUNTRIES = [
    "India", "United States", "United Kingdom", "Canada", "Australia",
    "United Arab Emirates", "Singapore", "Germany", "France", "Italy",
    "Spain", "Switzerland", "Japan", "South Korea", "Thailand",
    "Indonesia", "Malaysia", "Maldives", "Netherlands", "New Zealand",
    "Brazil", "South Africa", "Other"
];

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// Custom TripNest-themed Calendar Picker
const CustomDatePicker = ({ value, onChange }) => {
    const [open, setOpen] = useState(false);
    const pickerRef = useRef(null);

    const parsedDate = value ? new Date(`${value}T00:00:00`) : null;
    const today = new Date();

    const [viewYear, setViewYear] = useState(parsedDate ? parsedDate.getFullYear() : 2000);
    const [viewMonth, setViewMonth] = useState(parsedDate ? parsedDate.getMonth() : today.getMonth());

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();

    const currentYear = today.getFullYear();
    const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

    const handlePrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const handleSelectDay = (day) => {
        const mm = String(viewMonth + 1).padStart(2, '0');
        const dd = String(day).padStart(2, '0');
        onChange(`${viewYear}-${mm}-${dd}`);
        setOpen(false);
    };

    const formattedDisplay = parsedDate
        ? parsedDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
        : '';

    return (
        <div className="relative" ref={pickerRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-200 bg-white text-left text-sm flex items-center justify-between outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 cursor-pointer"
            >
                <span className={formattedDisplay ? "text-stone-800 font-medium" : "text-stone-400"}>
                    {formattedDisplay || "Select date of birth"}
                </span>
                <CalendarIcon size={16} className="text-teal-700 shrink-0" />
            </button>

            {open && (
                <div className="absolute left-0 z-50 mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-stone-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.14)] overflow-hidden">
                    {/* Calendar Header */}
                    <div className="p-3 bg-[#F6F3EE] border-b border-stone-200/80 flex items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={handlePrevMonth}
                            className="p-1.5 rounded-lg hover:bg-white text-teal-800 transition cursor-pointer"
                        >
                            <ChevronLeft size={16} />
                        </button>

                        <div className="flex items-center gap-1.5">
                            <select
                                value={viewMonth}
                                onChange={(e) => setViewMonth(Number(e.target.value))}
                                className="text-xs font-bold text-stone-800 bg-white border border-stone-200 rounded-lg px-2 py-1 outline-none focus:border-teal-600 cursor-pointer"
                            >
                                {MONTHS.map((m, idx) => (
                                    <option key={m} value={idx}>{m}</option>
                                ))}
                            </select>

                            <select
                                value={viewYear}
                                onChange={(e) => setViewYear(Number(e.target.value))}
                                className="text-xs font-bold text-stone-800 bg-white border border-stone-200 rounded-lg px-2 py-1 outline-none focus:border-teal-600 cursor-pointer"
                            >
                                {years.map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="button"
                            onClick={handleNextMonth}
                            className="p-1.5 rounded-lg hover:bg-white text-teal-800 transition cursor-pointer"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 px-3 pt-3 pb-1 text-center">
                        {WEEKDAYS.map((day) => (
                            <span key={day} className="text-[11px] font-bold uppercase text-stone-400">
                                {day}
                            </span>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1 p-3 pt-1">
                        {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                            <div key={`empty-${idx}`} />
                        ))}

                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                            const isSelected =
                                parsedDate &&
                                parsedDate.getFullYear() === viewYear &&
                                parsedDate.getMonth() === viewMonth &&
                                parsedDate.getDate() === day;

                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => handleSelectDay(day)}
                                    className={`h-8 w-8 mx-auto rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${isSelected
                                        ? "bg-linear-to-r from-teal-700 to-teal-600 text-white shadow-sm ring-2 ring-amber-300/60"
                                        : "text-stone-700 hover:bg-[#F6F3EE] hover:text-teal-800"
                                        }`}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

const Profile = () => {
    const { user } = useSelector((store) => store.auth);
    const dispatch = useDispatch();

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        country: '',
        gender: '',
        dateOfBirth: '',
        address: '',
        passportNumber: '',
        aadharNumber: '',
    });

    useEffect(() => {
        document.title = "Profile | TripNest";
    }, []);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                password: '',
                phone: user.phone || '',
                country: user.country || '',
                gender: user.gender || '',
                dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
                address: user.address || '',
                passportNumber: user.passportNumber || '',
                aadharNumber: user.aadharNumber || '',
            });
        }
    }, [user]);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get(
                    `${import.meta.env.VITE_USER_ENDPOINT}/profile`,
                    { withCredentials: true }
                );
                if (res.data.success) {
                    dispatch(setUser(res.data.user));
                }
            } catch (error) {
                console.error("Failed to fetch profile:", error);
            }
        };

        fetchProfile();
    }, [dispatch]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCancel = () => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                password: '',
                phone: user.phone || '',
                country: user.country || '',
                gender: user.gender || '',
                dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
                address: user.address || '',
                passportNumber: user.passportNumber || '',
                aadharNumber: user.aadharNumber || '',
            });
        }
        setShowPassword(false);
        setIsEditing(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);

            const payload = { ...formData };
            if (!payload.password?.trim()) {
                delete payload.password;
            }

            const res = await axios.put(
                `${import.meta.env.VITE_USER_ENDPOINT}/update-profile`,
                payload,
                {
                    headers: { "Content-Type": "application/json" },
                    withCredentials: true,
                }
            );

            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success(res.data.message || "Profile updated successfully");
                setIsEditing(false);
                setShowPassword(false);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    const getInitials = (name) => (name ? name.charAt(0).toUpperCase() : "U");

    const formatReadDate = (dateStr) => {
        if (!dateStr) return "Not added";
        const d = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const inputClass =
        "w-full h-11 px-3.5 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10";

    const selectClass =
        "w-full h-11 pl-3.5 pr-10 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm outline-none appearance-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 cursor-pointer";

    return (
        <div className="w-full min-h-[calc(100vh-4rem)] bg-[#FAF8F5] p-4 sm:p-6 lg:p-8">
            <form onSubmit={handleSubmit} className="w-full space-y-6">
                {/* Top Page Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 rounded-2xl border border-stone-200/80 shadow-xs">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Account Settings
                        </p>
                        <h1 className="text-2xl font-bold text-stone-900 tracking-tight mt-0.5">
                            {user.role} Profile
                        </h1>
                        <p className="text-sm text-stone-500 mt-0.5">
                            Manage your personal details, travel documents, and account security.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {!isEditing ? (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition-all cursor-pointer"
                            >
                                <Pencil size={15} />
                                Edit Profile
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-sm font-semibold transition-all cursor-pointer"
                                >
                                    <X size={15} />
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white text-sm font-semibold shadow-md shadow-teal-700/20 transition-all disabled:opacity-60 cursor-pointer"
                                >
                                    <Save size={15} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Full-Width 12-Column Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    {/* LEFT COLUMN: Profile Summary Card */}
                    <div className="xl:col-span-4 bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
                        <div className="h-28 bg-linear-to-r from-teal-900 via-teal-700 to-teal-600 relative overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-amber-300/20 blur-2xl" />
                        </div>

                        <div className="px-6 pb-6">
                            <div className="relative -mt-12 mb-4 flex items-end justify-between">
                                <div className="relative">
                                    <div className="h-22 w-22 rounded-2xl border-4 border-white bg-linear-to-br from-teal-700 to-teal-900 flex items-center justify-center shadow-lg">
                                        <span className="text-3xl font-bold text-amber-300">
                                            {getInitials(formData.name || user?.name)}
                                        </span>
                                    </div>
                                    {/* <span className="absolute -bottom-1 -right-1 h-4 w-4 bg-emerald-900 rounded-full border-2 border-white" /> */}
                                </div>

                                {user?.role && (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200/70">
                                        {user.role}
                                    </span>
                                )}
                            </div>

                            <h2 className="text-xl font-bold text-stone-900">
                                {user?.name}
                            </h2>
                            <p className="text-sm text-stone-500 break-all mt-0.5">
                                {user?.email}
                            </p>

                            <div className="mt-5 pt-5 border-t border-stone-100 space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-stone-500">Phone</span>
                                    <span className="font-medium text-stone-800">{user?.phone}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-stone-500">Country</span>
                                    <span className="font-medium text-stone-800">{user?.country}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-stone-500">Gender</span>
                                    <span className="font-medium text-stone-800">{user?.gender}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-stone-500">User ID</span>
                                    <span className="font-mono text-xs text-stone-600 truncate max-w-40">
                                        {user?._id || "N/A"}
                                    </span>
                                </div>
                                {/* add more dtails */}
                            </div>

                            <div className="mt-5 p-3.5 rounded-xl bg-[#F6F3EE] border border-stone-200/70 flex items-center gap-3">
                                <ShieldCheck size={20} className="text-teal-700 shrink-0" />
                                <p className="text-xs text-stone-600 leading-relaxed">
                                    Your travel documents are encrypted and used only for verified bookings.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Editable Sections */}
                    <div className="xl:col-span-8 space-y-6">
                        {/* Card 1: Personal Information */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-5 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Personal Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Full Name */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <User size={14} className="text-teal-700" />
                                        Full Name
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter full name"
                                            required
                                            className={inputClass}
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium">{user?.name || "N/A"}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <Mail size={14} className="text-teal-700" />
                                        Email Address
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="name@example.com"
                                            required
                                            className={inputClass}
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium break-all">{user?.email || "N/A"}</p>
                                    )}
                                </div>

                                {/* Phone */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <Phone size={14} className="text-teal-700" />
                                        Phone Number
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+91 98765 43210"
                                            className={inputClass}
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium">{user?.phone || "Not added"}</p>
                                    )}
                                </div>

                                {/* Country Dropdown */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <Globe size={14} className="text-teal-700" />
                                        Country
                                    </label>
                                    {isEditing ? (
                                        <div className="relative">
                                            <select
                                                name="country"
                                                value={formData.country}
                                                onChange={handleChange}
                                                className={selectClass}
                                            >
                                                <option value="">Select country</option>
                                                {COUNTRIES.map((c) => (
                                                    <option key={c} value={c}>{c}</option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                size={16}
                                                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-teal-700"
                                            />
                                        </div>
                                    ) : (
                                        <p className="text-stone-900 font-medium">{user?.country || "Not added"}</p>
                                    )}
                                </div>

                                {/* Gender Dropdown */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <User size={14} className="text-teal-700" />
                                        Gender
                                    </label>
                                    {isEditing ? (
                                        <div className="relative">
                                            <select
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleChange}
                                                className={selectClass}
                                            >
                                                <option value="">Select gender</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Prefer not to say">Prefer not to say</option>
                                            </select>
                                            <ChevronDown
                                                size={16}
                                                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-teal-700"
                                            />
                                        </div>
                                    ) : (
                                        <p className="text-stone-900 font-medium">{user?.gender || "Not specified"}</p>
                                    )}
                                </div>

                                {/* Date of Birth (Custom Themed Calendar) */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <CalendarIcon size={14} className="text-teal-700" />
                                        Date of Birth
                                    </label>
                                    {isEditing ? (
                                        <CustomDatePicker
                                            value={formData.dateOfBirth}
                                            onChange={(val) =>
                                                setFormData((prev) => ({ ...prev, dateOfBirth: val }))
                                            }
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium">
                                            {formatReadDate(user?.dateOfBirth)}
                                        </p>
                                    )}
                                </div>

                                {/* Address */}
                                <div className="md:col-span-2 p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <MapPin size={14} className="text-teal-700" />
                                        Address
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            placeholder="Street, City, State, Postal Code"
                                            className={inputClass}
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium">{user?.address || "Not added"}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Card 2: Travel & Identity Documents */}
                        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-5 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Travel &amp; Identity Documents
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                {/* Aadhaar Number */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <CreditCard size={14} className="text-teal-700" />
                                        Aadhaar Number <i className="text-xs text-stone-500 normal-case"><span className="text-red-500 pr-0.5">*</span>For Indian Residents Only</i>
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="aadharNumber"
                                            value={formData.aadharNumber}
                                            onChange={handleChange}
                                            placeholder="Enter 12-digit Aadhaar number"
                                            maxLength={14}
                                            className={inputClass}
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium font-mono text-sm">
                                            {user?.aadharNumber || "Not added"}
                                        </p>
                                    )}
                                </div>


                                {/* Passport Number */}
                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <FileCheck size={14} className="text-teal-700" />
                                        Passport Number <i className="text-xs text-stone-500 normal-case"><span className="text-red-500 pr-0.5">*</span>Mandatory for Travelers from Outside India</i>
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="passportNumber"
                                            value={formData.passportNumber}
                                            onChange={handleChange}
                                            placeholder="Enter passport number"
                                            className={inputClass}
                                        />
                                    ) : (
                                        <p className="text-stone-900 font-medium font-mono text-sm">
                                            {user?.passportNumber || "Not added"}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Card 3: Security (only shown in Edit mode) */}
                        {isEditing && (
                            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-6">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-teal-700 mb-5 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                    Security
                                </h3>

                                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70 max-w-md">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                                        <Lock size={14} className="text-teal-700" />
                                        New Password (Optional)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Leave blank to keep current password"
                                            className={`${inputClass} pr-10`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-teal-700 cursor-pointer"
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Profile;