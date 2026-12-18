import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Compass,
    MapPin,
    CalendarCheck,
    Users,
    Sparkles,
    HeartHandshake,
    Target,
    Eye,
    ArrowRight,
    Mountain,
    Landmark,
    Palmtree
} from "lucide-react";

const SPECIAL_FEATURES = [
    {
        number: "01",
        title: "Curated Travel Experiences",
        desc: "We bring together handpicked destinations and thoughtfully designed tour packages to help you discover places worth exploring.",
        Icon: Compass,
    },
    {
        number: "02",
        title: "Destinations for Every Traveller",
        desc: "Whether you love mountains, beaches, nature, adventure, or cultural experiences, find destinations that suit your interests.",
        Icon: MapPin,
    },
    {
        number: "03",
        title: "Carefully Planned Itineraries",
        desc: "Every journey deserves proper planning. Our detailed itineraries help you understand your travel schedule, activities, and experiences before your trip begins.",
        Icon: CalendarCheck,
    },
    {
        number: "04",
        title: "Adventure & Group Tours",
        desc: "Travel your way with exciting adventure experiences and group tours. Explore new destinations, meet fellow travellers, and make every journey memorable.",
        Icon: Users,
    },
    {
        number: "05",
        title: "Simple & Convenient Planning",
        desc: "Explore destinations, compare tour packages, discover offers, and find the information you need to plan your next escape.",
        Icon: Sparkles,
    },
    {
        number: "06",
        title: "Customer-Focused Experience",
        desc: "Your travel experience matters to us. We aim to make every step of your journey smooth, comfortable, and enjoyable.",
        Icon: HeartHandshake,
    },
];

const INDIA_REGIONS = [
    {
        name: "North East India",
        subtitle: "Valleys, Waterfalls & Living Cultures",
        desc: "Discover lush green valleys, breathtaking mountains, peaceful landscapes, waterfalls, and vibrant local cultures.",
        image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
        Icon: Mountain,
    },
    {
        name: "North India",
        subtitle: "Majestic Peaks & Timeless Heritage",
        desc: "Experience majestic mountains, historical landmarks, spiritual destinations, and unforgettable adventures.",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
        Icon: Landmark,
    },
    {
        name: "South India",
        subtitle: "Beaches, Tea Gardens & Ancient Temples",
        desc: "Explore beautiful beaches, peaceful hill stations, lush tea gardens, ancient temples, and rich cultural heritage.",
        image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80",
        Icon: Palmtree,
    },
];

const About = () => {
    useEffect(() => {
        document.title = "About TripNest - Your Next Adventure Starts Here!";
    }, []);

    return (
        <div className="w-full bg-[#FAF8F5] text-stone-900">
            {/* HERO SECTION */}
            <section className="relative overflow-hidden bg-teal-950 text-white px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
                <img
                    src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=80"
                    alt="Scenic mountain lake"
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-linear-to-b from-slate-950/70 via-teal-950/80 to-teal-950/95" />

                <div className="relative z-10 max-w-7xl mx-auto text-center">
                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12]">
                        Discover the World,
                        <span className="block text-amber-300 font-serif italic font-normal mt-2">
                            Create Unforgettable Memories
                        </span>
                    </h1>

                    <p className="mt-6 text-base sm:text-lg text-white/90 font-medium max-w-3xl mx-auto leading-relaxed">
                        Welcome to <span className="text-amber-300 font-semibold">TripNest - Your Next Adventure Starts Here!</span>
                    </p>
                    <p className="text-sm text-white/80 mt-3">
                        your trusted companion for discovering incredible destinations and creating unforgettable travel experiences.
                    </p>

                    <div className="mt-5 space-y-3 text-sm sm:text-base text-white/80 max-w-3xl mx-auto leading-relaxed">
                        <p>
                            We believe that travelling is more than just visiting new places. It&apos;s about exploring different cultures, experiencing breathtaking landscapes, meeting new people, and creating memories that last a lifetime.
                        </p>
                        <p>
                            At TripNest, our goal is to make travel planning simple, enjoyable, and accessible for everyone. Whether you&apos;re looking for a peaceful getaway, an adventurous mountain escape, a family vacation, or an exciting group tour, we help you discover experiences that match your travel dreams.
                        </p>
                    </div>
                </div>
            </section>

            {/* WHO WE ARE */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Visual Card */}
                    <div className="lg:col-span-5">
                        <div className="relative rounded-3xl overflow-hidden border border-stone-200/80 shadow-md h-80 sm:h-96">
                            <img
                                src="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80"
                                alt="Curated mountain journey"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-teal-950/85 via-transparent to-transparent" />
                            <div className="absolute bottom-5 left-5 right-5 text-white">
                                <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                                    TripNest – Curated Escapes
                                </p>
                                <p className="text-lg font-bold mt-1">
                                    Thoughtfully planned journeys across India
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Narrative */}
                    <div className="lg:col-span-7 space-y-5">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-teal-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Our Story
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1.5">
                                Who We Are
                            </h2>
                        </div>

                        <div className="space-y-4 text-sm sm:text-base text-stone-600 leading-relaxed">
                            <p>
                                TripNest is a travel platform designed to connect travellers with carefully curated destinations and thoughtfully planned tour packages.
                            </p>
                            <p>
                                From the beautiful mountains of North East India to the historic cities of North India and the scenic landscapes of South India, we bring together exciting travel opportunities in one place.
                            </p>
                            <p>
                                We focus on providing travellers with well-organized tour packages, detailed itineraries, transparent information, and a smooth booking experience.
                            </p>
                        </div>

                        <div className="p-4 sm:p-5 rounded-2xl bg-[#F6F3EE] border border-stone-200/80">
                            <p className="text-sm sm:text-base font-semibold text-teal-900 leading-relaxed">
                                Our mission is simple: to help you spend less time worrying about travel arrangements and more time enjoying your journey.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* WHAT MAKES TRIPNEST SPECIAL */}
            <section className="bg-[#F6F3EE] border-y border-stone-200/80 py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <p className="text-xs font-bold uppercase tracking-widest text-teal-700 inline-flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Why Travel With Us
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
                            What Makes TripNest Special?
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {SPECIAL_FEATURES.map(({ number, title, desc, Icon }) => (
                            <div
                                key={number}
                                className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:border-teal-600/35 hover:shadow-md transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                                            <Icon size={21} />
                                        </div>
                                        {/* <span className="text-xs font-mono font-bold text-stone-300">
                                            {number}
                                        </span> */}
                                    </div>

                                    <h3 className="text-lg font-bold text-stone-900">
                                        {title}
                                    </h3>
                                    <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                                        {desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* EXPLORE INCREDIBLE INDIA */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                <div className="max-w-3xl mx-auto text-center mb-12">
                    <p className="text-xs font-bold uppercase tracking-widest text-teal-700 inline-flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Regional Highlights
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
                        Explore Incredible India
                    </h2>
                    <p className="text-sm sm:text-base text-stone-600 mt-3 leading-relaxed">
                        India is full of extraordinary destinations, each offering something unique. TripNest brings you closer to some of the country&apos;s most beautiful travel experiences.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {INDIA_REGIONS.map(({ name, subtitle, desc, image, Icon }) => (
                        <div
                            key={name}
                            className="bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-lg transition-all flex flex-col group"
                        >
                            <div className="relative h-52 overflow-hidden bg-stone-200">
                                <img
                                    src={image}
                                    alt={name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-linear-to-t from-slate-950/75 via-transparent to-transparent" />
                                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                                            {subtitle}
                                        </p>
                                        <h3 className="text-xl font-bold mt-0.5">
                                            {name}
                                        </h3>
                                    </div>
                                    <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-amber-300 shrink-0">
                                        <Icon size={18} />
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <p className="text-sm text-stone-600 leading-relaxed">
                                    {desc}
                                </p>

                                <Link
                                    to="/destinations"
                                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 group/link"
                                >
                                    <span>Discover {name}</span>
                                    <ArrowRight
                                        size={14}
                                        className="transition-transform group-hover/link:translate-x-1"
                                    />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                <p className="text-center text-sm sm:text-base font-semibold text-stone-700 mt-10">
                    Every destination has a story waiting to be discovered. Let TripNest help you find yours.
                </p>
            </section>

            {/* OUR MISSION & OUR VISION */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Mission */}
                    <div className="p-7 sm:p-8 rounded-3xl bg-white border border-stone-200/80 shadow-xs space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                            <Target size={24} />
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
                            Our Mission
                        </h2>
                        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                            Our mission is to make travel planning easier and more enjoyable by bringing together inspiring destinations, well-planned tour packages, and convenient travel experiences.
                        </p>
                        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                            We want to encourage more people to explore, experience different cultures, and create meaningful memories through travel.
                        </p>
                    </div>

                    {/* Vision */}
                    <div className="p-7 sm:p-8 rounded-3xl bg-white border border-stone-200/80 shadow-xs space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                            <Eye size={24} />
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-stone-900">
                            Our Vision
                        </h2>
                        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                            Our vision is to become a trusted travel platform where every traveller can discover their perfect escape.
                        </p>
                        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                            We aspire to make travel more accessible, organized, and enjoyable while continuously expanding our destinations and experiences.
                        </p>
                    </div>
                </div>
            </section>

            {/* START YOUR JOURNEY CTA BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="relative rounded-3xl overflow-hidden bg-linear-to-r from-teal-900 via-teal-800 to-teal-700 px-6 sm:px-12 py-12 sm:py-16 text-white shadow-xl">
                    <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-300/15 blur-3xl" />

                    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                        <div className="max-w-2xl space-y-3">
                            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                                TripNest - Curated Escapes
                            </p>
                            <h2 className="text-2xl sm:text-4xl font-bold leading-tight">
                                Start Your Journey With TripNest
                            </h2>
                            <p className="text-white/85 text-sm sm:text-base leading-relaxed">
                                The world is full of beautiful places waiting to be explored. Whether you&apos;re planning your first trip, your next family vacation, or an adventurous escape with friends, your next great experience starts here.
                            </p>
                            <div className="pt-2">
                                <p className="text-sm sm:text-base font-bold text-amber-300">
                                    Don&apos;t just dream about travelling. Make it happen.
                                </p>
                                <p className="text-xs sm:text-sm text-white/80 italic mt-0.5">
                                    {/* Find Your Escape. Create Your Story. */}
                                    Find Your Journey, Discover Your World! 🌎
                                </p>
                            </div>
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
                                <span>Browse Destinations</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;