import React from "react";
import Skeleton from "react-loading-skeleton";

const CardSkeleton = () => (
    <div className="bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-xs flex flex-col">
        <Skeleton height={224} borderRadius={0} containerClassName="block leading-none" />
        <div className="p-5 flex-1 flex flex-col">
            <Skeleton width={110} height={12} className="mb-1.5" />
            <Skeleton width="76%" height={22} />
            <div className="mt-2.5 space-y-1">
                <Skeleton height={13} />
                <Skeleton width="66%" height={13} />
            </div>
            <div className="pt-4 mt-5 border-t border-stone-100 flex items-center justify-between gap-3">
                <Skeleton width={86} height={18} />
                <Skeleton width={104} height={34} borderRadius={12} />
            </div>
        </div>
    </div>
);

const BookingSkeleton = () => (
    <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-3 h-48 lg:h-auto min-h-48">
                <Skeleton height="100%" borderRadius={0} containerClassName="block h-full leading-none" />
            </div>
            <div className="lg:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                        <Skeleton width={180} height={12} />
                        <Skeleton width="55%" height={24} />
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton width={90} height={26} borderRadius={999} />
                        <Skeleton width={115} height={26} borderRadius={999} />
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/70">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="space-y-1.5">
                            <Skeleton width={70} height={10} />
                            <Skeleton width={95} height={16} />
                        </div>
                    ))}
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                    <Skeleton width={140} height={12} />
                    <div className="flex items-center gap-2.5">
                        <Skeleton width={110} height={32} borderRadius={12} />
                        <Skeleton width={115} height={32} borderRadius={12} />
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const OfferSkeleton = () => (
    <div className="sm:h-31 bg-[#FAF8F5] rounded-2xl border border-stone-200/80 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
                <Skeleton width={88} height={22} borderRadius={8} />
                <Skeleton width={74} height={22} borderRadius={999} />
                <Skeleton width={56} height={22} borderRadius={999} />
            </div>
            <Skeleton width="45%" height={16} />
            <Skeleton width="72%" height={13} />
            <div className="flex flex-wrap gap-3 pt-0.5">
                <Skeleton width={90} height={12} />
                <Skeleton width={110} height={12} />
                <Skeleton width={70} height={12} />
            </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
            <Skeleton width={66} height={30} borderRadius={12} />
            <Skeleton width={30} height={30} borderRadius={12} />
        </div>
    </div>
);

const StatSkeleton = () => (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex items-center gap-3.5">
        <Skeleton width={44} height={44} borderRadius={12} />
        <div className="space-y-1.5">
            <Skeleton width={75} height={11} />
            <Skeleton width={40} height={22} />
        </div>
    </div>
);

const VARIANT_CONFIG = {
    card: {
        Component: CardSkeleton,
        defaultWrapper: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
    },
    booking: {
        Component: BookingSkeleton,
        defaultWrapper: "space-y-5",
    },
    offer: {
        Component: OfferSkeleton,
        defaultWrapper: "space-y-3",
    },
    stat: {
        Component: StatSkeleton,
        defaultWrapper: "grid grid-cols-2 lg:grid-cols-4 gap-4",
    },
};

const SkeletonLoader = ({ variant = "card", count = 1, className = "", ...rest }) => {
    // Inline / single-line fallback (for counts, badges, or custom dimensions)
    if (variant === "line" || !VARIANT_CONFIG[variant]) {
        return <Skeleton count={count} className={className} {...rest} />;
    }

    const { Component, defaultWrapper } = VARIANT_CONFIG[variant];

    return (
        <div className={className || defaultWrapper}>
            {Array.from({ length: count }).map((_, idx) => (
                <Component key={idx} />
            ))}
        </div>
    );
};

export default SkeletonLoader;