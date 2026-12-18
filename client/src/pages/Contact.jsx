import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
    Mail,
    Phone,
    MapPin,
    Clock,
    Send,
    Compass,
    Ticket,
    Map,
    Sparkles,
    MessageSquarePlus,
    ArrowRight,
    User,
    CheckCircle2
} from "lucide-react";

// Replace sample contact details below with your actual business contact information
const CONTACT_DETAILS = [
    {
        label: "Email",
        value: "support@tripnest.com",
        href: "mailto:support@tripnest.com",
        Icon: Mail,
    },
    {
        label: "Phone",
        value: "+91 XXXXX XXXXX",
        href: "tel:+910000000000",
        Icon: Phone,
    },
    {
        label: "Location",
        value: "Kolkata, West Bengal, India",
        href: null,
        Icon: MapPin,
    },
    {
        label: "Working Hours",
        value: "Monday – Saturday, 10:00 AM – 6:00 PM",
        href: null,
        Icon: Clock,
    },
];

const HELP_TOPICS = [
    {
        title: "Tour Package Enquiries",
        desc: "Get detailed information about our available tour packages.",
        Icon: Compass,
    },
    {
        title: "Booking Assistance",
        desc: "Need help with your travel booking? We're here to guide you.",
        Icon: Ticket,
    },
    {
        title: "Destination Information",
        desc: "Discover more about destinations, activities, and travel experiences.",
        Icon: Map,
    },
    {
        title: "Customized Travel Plans",
        desc: "Have a specific travel plan in mind? Tell us about it.",
        Icon: Sparkles,
    },
    {
        title: "Feedback & Suggestions",
        desc: "Your feedback helps us improve our services.",
        Icon: MessageSquarePlus,
    },
];

const Contact = () => {
    const user = useSelector((store) => store?.auth?.user);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        topic: "Tour Package Enquiries",
        message: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        document.title = "Contact Us – TripNest - Your Next Adventure Starts Here!";
    }, []);

    useEffect(() => {
        if (user) {
            setFormData((prev) => ({
                ...prev,
                fullName: prev.fullName || user?.name || "",
                email: prev.email || user?.email || "",
                phone: prev.phone || user?.phone || "",
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim()) {
            toast.error("Please fill in your name, email, and message");
            return;
        }

        try {
            setSubmitting(true);
            await new Promise((resolve) => setTimeout(resolve, 500));

            setSubmitted(true);
            toast.success("Message sent! Our TripNest team will get back to you soon.");
            setFormData((prev) => ({ ...prev, message: "" }));
        } catch (error) {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full bg-[#FAF8F5] text-stone-900">
            {/* HERO SECTION */}
            <section className="relative overflow-hidden bg-teal-950 text-white px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
                <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80"
                    alt="Coastal travel destination"
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-linear-to-b from-slate-950/70 via-teal-950/80 to-teal-950/95" />

                <div className="relative z-10 max-w-7xl mx-auto text-center">
                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12]">
                        We&apos;d Love to
                        <span className="block text-amber-300 font-serif italic font-normal mt-2">
                            Hear From You!
                        </span>
                    </h1>

                    <p className="mt-6 text-base sm:text-lg text-white/90 font-medium max-w-3xl mx-auto leading-relaxed">
                        Have questions about a destination, tour package, booking, or your upcoming adventure? We&apos;re here to help!
                    </p>

                    <div className="mt-4 space-y-3 text-sm sm:text-base text-white/80 max-w-3xl mx-auto leading-relaxed">
                        <p>
                            At <span className="text-amber-300 font-semibold">TripNest - Your Next Adventure Starts Here!</span>
                        </p>
                        <p>
                            we believe every great journey begins with good communication. Whether you need help choosing the perfect destination, want more information about a package, or have a special travel request, our team is happy to assist you.
                        </p>
                        <p className="font-medium text-white/90">
                            Reach out to us, and let&apos;s make your next travel experience unforgettable!
                        </p>
                    </div>
                </div>
            </section>

            {/* MAIN CONTENT: GET IN TOUCH + CONTACT FORM */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                    {/* LEFT COLUMN: Get in Touch */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 sm:p-8 space-y-6">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                    Get in Touch
                                </p>
                                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1.5">
                                    Have a Question?
                                </h2>
                                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                                    Our team is ready to answer your questions and help you plan your next escape.
                                </p>
                            </div>

                            <div className="space-y-3.5">
                                {CONTACT_DETAILS.map(({ label, value, href, Icon }) => (
                                    <div key={label}
                                        className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/70 flex items-start gap-3.5"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                            <Icon size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                {label}
                                            </p>
                                            {href ? (
                                                <a href={href} className="text-sm sm:text-base font-bold text-stone-900 hover:text-teal-700 transition break-all">
                                                    {value}
                                                </a>
                                            ) : (
                                                <p className="text-sm sm:text-base font-bold text-stone-900">
                                                    {value}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Send Us a Message Form */}
                    <div className="lg:col-span-7">
                        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 sm:p-8">
                            <div className="mb-6">
                                <p className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                    Direct Enquiry
                                </p>
                                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1.5">
                                    Send Us a Message
                                </h2>
                                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                                    Have something specific in mind? Fill out our contact form, and we&apos;ll get back to you as soon as possible.
                                </p>
                            </div>

                            {submitted && (
                                <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-3 text-emerald-900">
                                    <CheckCircle2 size={19} className="text-emerald-600 shrink-0 mt-0.5" />
                                    <div className="text-xs sm:text-sm">
                                        <p className="font-bold">
                                            Thank you for reaching out!
                                        </p>
                                        <p className="text-emerald-800 mt-0.5">
                                            We have received your message and will respond during our working hours.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Full Name */}
                                    <div>
                                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                                            <input type="text" name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="Enter your full name"
                                                className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                            />
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                                            <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="you@example.com"
                                                className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Phone */}
                                    <div>
                                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                            Phone Number{" "}
                                            <span className="text-xs font-normal text-stone-400">
                                                (Optional)
                                            </span>
                                        </label>
                                        <div className="relative">
                                            <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 98765 43210"
                                                className="w-full h-12 pl-10 pr-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white"
                                            />
                                        </div>
                                    </div>

                                    {/* Topic */}
                                    <div>
                                        <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                            How Can We Help?
                                        </label>
                                        <select name="topic" value={formData.topic} onChange={handleChange}
                                            className="w-full h-12 px-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white cursor-pointer"
                                        >
                                            {HELP_TOPICS.map(({ title }) => (
                                                <option key={title} value={title}>
                                                    {title}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                        Your Message
                                    </label>
                                    <textarea name="message" rows={4} required value={formData.message} onChange={handleChange} placeholder="Tell us about your preferred destination, travel dates, group size, or question..."
                                        className="w-full p-4 rounded-xl border border-stone-200 bg-stone-50/70 text-stone-800 text-sm placeholder:text-stone-400 outline-none transition-all focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 focus:bg-white resize-none"
                                    />
                                </div>

                                <button type="submit" disabled={submitting}
                                    className="w-full sm:w-auto px-7 h-12 rounded-xl bg-linear-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-teal-700/25 transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                                >
                                    <Send size={16} />
                                    <span>
                                        {submitting ? "Sending..." : "Send Message"}
                                    </span>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW CAN WE HELP YOU */}
            <section className="bg-[#F6F3EE] border-y border-stone-200/80 py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <p className="text-xs font-bold uppercase tracking-widest text-teal-700 inline-flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Support &amp; Assistance
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
                            How Can We Help You?
                        </h2>
                        <p className="text-sm sm:text-base text-stone-600 mt-2">
                            We&apos;re happy to assist with:
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {HELP_TOPICS.map(({ title, desc, Icon }) => (
                            <div key={title}
                                className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:border-teal-600/35 hover:shadow-md transition-all"
                            >
                                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                                    <Icon size={21} />
                                </div>
                                <h3 className="text-lg font-bold text-stone-900">
                                    {title}
                                </h3>
                                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* LET'S PLAN YOUR NEXT ESCAPE CTA BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                <div className="relative rounded-3xl overflow-hidden bg-linear-to-r from-teal-900 via-teal-800 to-teal-700 px-6 sm:px-12 py-12 sm:py-16 text-white shadow-xl">
                    <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-300/15 blur-3xl" />

                    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                        <div className="max-w-2xl space-y-2.5">
                            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                                TripNest – Curated Escapes
                            </p>
                            <h2 className="text-2xl sm:text-4xl font-bold leading-tight">
                                Let&apos;s Plan Your Next Escape!
                            </h2>
                            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
                                Your next adventure is just one conversation away.
                            </p>
                            <p className="text-sm sm:text-base font-bold text-amber-300 pt-1">
                                Explore More. Worry Less. Travel Better.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <Link
                                to="/packages"
                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-teal-950 font-bold text-sm shadow-lg transition-all active:scale-[0.98]"
                            >
                                <span>Explore Tour Packages</span>
                                <ArrowRight size={17} />
                            </Link>

                            <Link
                                to="/destinations"
                                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-all"
                            >
                                <span>View Destinations</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;