import React, { useState, useEffect, useRef } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const MonthPicker = ({ value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());

    const pickerRef = useRef(null);

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    // Close calendar when clicking outside
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                pickerRef.current && !pickerRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("touchstart", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("touchstart", handleOutsideClick);
        };
    }, []);

    const selectedLabel = value ? (() => {
        const [year, month] = value.split("-").map(Number);
        return new Date(year, month - 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    })()
        : "Select travel month";

    const isPastMonth = (index) => calendarYear < currentYear || (calendarYear === currentYear && index < currentMonth);

    const handleSelect = (index) => {
        const selectedValue = `${calendarYear}-${String(index + 1).padStart(2, "0")}`;
        onChange(selectedValue);
        setIsOpen(false);
    };

    const handleToggle = () => {
        if (!isOpen && value) {
            setCalendarYear(Number(value.split("-")[0]));
        }
        setIsOpen(prev => !prev);
    };

    return (
        <div ref={pickerRef} className="relative w-full">

            {/* Trigger */}
            <button type="button" onClick={handleToggle}
                className={`w-full h-12 px-3.5 rounded-xl bg-stone-50 flex items-center gap-3 text-left border transition-all duration-200
                    ${isOpen ? "border-teal-600 ring-2 ring-teal-600/10 bg-white" : "border-transparent hover:bg-white hover:border-stone-200"}`}>
                <Calendar size={18} className="text-teal-700 shrink-0" />

                <span className={`text-sm truncate flex-1 ${value ? "text-stone-800 font-medium" : "text-stone-400"}`}>
                    {selectedLabel}
                </span>

                <ChevronRight size={16} className={`text-stone-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
            </button>

            {/* Calendar Popup */}
            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-full min-w-70 sm:min-w-[320px] z-50 bg-white rounded-xl border border-stone-200 shadow-xl p-2.5">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-2.5">

                        <div>
                            <p className="text-[9px] uppercase tracking-widest font-bold text-teal-700">
                                Travel Planner
                            </p>

                            <h3 className="text-base font-bold text-stone-900">
                                Choose Month
                            </h3>
                        </div>

                        <div className="flex items-center gap-1.5">

                            <button type="button" disabled={calendarYear <= currentYear} onClick={() => setCalendarYear(prev => prev - 1)}
                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-stone-50 text-stone-600 hover:bg-teal-50 hover:text-teal-700 disabled:opacity-30 disabled:cursor-not-allowed transition">
                                <ChevronLeft size={15} />
                            </button>

                            <span className="font-bold text-stone-800 text-xs min-w-10 text-center">
                                {calendarYear}
                            </span>

                            <button type="button" onClick={() => setCalendarYear(prev => prev + 1)}
                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-stone-50 text-stone-600 hover:bg-teal-50 hover:text-teal-700 transition"
                            >
                                <ChevronRight size={15} />
                            </button>

                        </div>
                    </div>

                    {/* Months */}
                    <div className="grid grid-cols-3 gap-1.5">
                        {months.map((month, index) => {
                            const monthValue = `${calendarYear}-${String(index + 1).padStart(2, "0")}`;
                            const isSelected = value === monthValue;
                            const disabled = isPastMonth(index);

                            return (
                                <button key={month} type="button" disabled={disabled} onClick={() => handleSelect(index)}
                                    className={`relative py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200 ${isSelected
                                        ? "bg-teal-700 text-white shadow-sm"
                                        : disabled
                                            ? "text-stone-300 cursor-not-allowed bg-stone-50/50"
                                            : "text-stone-600 bg-stone-50 hover:bg-teal-50 hover:text-teal-800"
                                        }`}
                                >
                                    {month.slice(0, 3)}

                                    {isSelected && (
                                        <span className="absolute top-1 right-1.5 w-1 h-1 rounded-full bg-amber-300" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between">

                        <span className="text-[10px] text-stone-400">Select travel month</span>

                        <button type="button" className="text-[10px] font-semibold text-teal-700 hover:text-teal-900 transition" onClick={() => {
                            onChange("");
                            setIsOpen(false);
                            setCalendarYear(currentYear);
                        }}>
                            Clear
                        </button>

                    </div>
                </div>
            )}
        </div>
    );
};

export default MonthPicker;
