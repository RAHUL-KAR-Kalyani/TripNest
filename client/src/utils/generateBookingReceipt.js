import { jsPDF } from "jspdf";

const formatINR = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDisplayDate = (dateValue) => {
    if (!dateValue) return "N/A";
    const parsed = typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue) ? new Date(`${dateValue}T00:00:00`) : new Date(dateValue);

    return Number.isNaN(parsed.getTime()) ? String(dateValue) : parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export const generateBookingReceipt = ({
    booking = {},
    selectedPackage = {},
    travelDate,
    numberOfTravelers = 1,
    contactDetails = {},
    specialRequests = "",
    paymentMethod = "Online",
    pricePerPerson = 0,
    totalAmount = 0,
    totalSavings = 0,
    appliedOffer = null,
    couponDiscount = 0,
    finalPayable = 0,
}) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;

    const bookingCode = booking?.bookingCode || `TN-${Date.now().toString().slice(-6)}`;
    const issuedOn = formatDisplayDate(booking?.createdAt || new Date());
    const bookingStatus = booking?.bookingStatus || "Confirmed";
    const paymentStatus = booking?.paymentStatus || (paymentMethod === "Pay Later" ? "Pending" : "Paid");

    // 1. TOP BRAND HEADER BANNER
    doc.setFillColor(15, 118, 110); // teal-700
    doc.rect(0, 0, pageWidth, 42, "F");

    doc.setFillColor(251, 191, 36); // amber-400 accent strip
    doc.rect(0, 42, pageWidth, 2, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("TripNest", margin, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(204, 251, 241); // teal-100
    doc.text("Curated Escapes & Seamless Journeys", margin, 25);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text("BOOKING RECEIPT", pageWidth - margin, 18, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(253, 230, 138); // amber-200
    doc.text(`Ref: ${bookingCode}`, pageWidth - margin, 25, { align: "right" });

    doc.setTextColor(240, 253, 250);
    doc.setFontSize(8.5);
    doc.text(`Issued: ${issuedOn}`, pageWidth - margin, 32, { align: "right" });

    let y = 53;

    // 2. STATUS & PAYMENT SUMMARY STRIP
    doc.setFillColor(246, 243, 238); // #F6F3EE
    doc.setDrawColor(231, 229, 228); // stone-200
    doc.roundedRect(margin, y, contentWidth, 18, 3, 3, "FD");

    const drawMetaColumn = (label, value, xPos, valueColor = [28, 25, 23]) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(120, 113, 108);
        doc.text(label.toUpperCase(), xPos, y + 6.5);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(...valueColor);
        doc.text(String(value), xPos, y + 13.5);
    };

    drawMetaColumn("Booking Code", bookingCode, margin + 5, [15, 118, 110]);
    drawMetaColumn("Reservation Status", bookingStatus, margin + 52, [4, 120, 87]);
    drawMetaColumn("Payment Mode", paymentMethod, margin + 102);
    drawMetaColumn("Payment Status", paymentStatus, margin + 145);

    y += 26;

    // Helper for section headings
    const drawSectionHeading = (title) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(15, 118, 110);
        doc.text(title.toUpperCase(), margin, y);
        doc.setDrawColor(231, 229, 228);
        doc.line(margin, y + 2, pageWidth - margin, y + 2);
        y += 8;
    };

    // Helper for 2-column label/value rows
    const drawDetailRow = (label, value) => {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(120, 113, 108);
        doc.text(label, margin + 4, y);

        doc.setFont("helvetica", "bold");
        doc.setTextColor(28, 25, 23);
        doc.text(String(value || "N/A"), pageWidth - margin - 4, y, {
            align: "right",
        });
        y += 6.5;
    };

    // 3. PACKAGE & TRIP DETAILS
    drawSectionHeading("1. Package & Trip Details");

    const locationLabel = selectedPackage.location || selectedPackage.destination?.name || "Curated Destination";

    const durationLabel = selectedPackage.duration ? `${selectedPackage.duration.days} Days / ${selectedPackage.duration.nights} Nights` : "Custom Duration";

    const travelerLabel = `${numberOfTravelers} ${numberOfTravelers === 1 ? "Person" : "People"}`;

    drawDetailRow("Tour Package", selectedPackage.name || "Tour Package");
    drawDetailRow("Destination", locationLabel);
    drawDetailRow("Duration", durationLabel);
    drawDetailRow("Departure Date", formatDisplayDate(travelDate));
    drawDetailRow("Travelers", travelerLabel);

    y += 4;

    // 4. LEAD TRAVELER CONTACT DETAILS
    drawSectionHeading("2. Lead Traveler Contact");

    drawDetailRow("Full Name", contactDetails.fullName);
    drawDetailRow("Email Address", contactDetails.email);
    drawDetailRow("Phone Number", contactDetails.phone);

    if (specialRequests && specialRequests.trim()) {
        y += 1;
        const wrappedNotes = doc.splitTextToSize(`Special Requests: ${specialRequests.trim()}`, contentWidth - 8);
        const boxHeight = wrappedNotes.length * 4.8 + 6;

        doc.setFillColor(250, 248, 245); // #FAF8F5
        doc.setDrawColor(231, 229, 228);
        doc.roundedRect(margin, y - 3, contentWidth, boxHeight, 2.5, 2.5, "FD");

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.8);
        doc.setTextColor(68, 64, 60);
        doc.text(wrappedNotes, margin + 4, y + 2);

        y += boxHeight + 3;
    }

    y += 4;

    // 5. FARE & PAYMENT BREAKDOWN
    drawSectionHeading("3. Fare & Payment Summary");

    const hasPackageDiscount = Number(totalSavings) > 0;

    const originalSubtotal = hasPackageDiscount ? Number(selectedPackage.price || 0) * numberOfTravelers : Number(totalAmount || 0);

    const ratePerPerson = hasPackageDiscount ? selectedPackage.price : pricePerPerson;

    const validCouponDiscount = Number(couponDiscount) > 0 && appliedOffer?.code ? Math.min(Number(couponDiscount), Number(totalAmount || 0)) : 0;
    // Always subtract valid coupon discount from the post-package subtotal

    const netPayable = Number(totalAmount) > 0 ? Math.max(0, Number(totalAmount) - validCouponDiscount) : Math.max(0, Number(finalPayable || 0));

    drawDetailRow(`Base Fare (${formatINR(ratePerPerson)} x ${numberOfTravelers})`, formatINR(originalSubtotal));

    if (hasPackageDiscount) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(4, 120, 87); // emerald-700
        doc.text("Package Discount Applied", margin + 4, y);
        doc.setFont("helvetica", "bold");
        doc.text(`- ${formatINR(totalSavings)}`, pageWidth - margin - 4, y, { align: "right" });
        y += 6.5;
    }

    if (validCouponDiscount > 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(4, 120, 87);
        doc.text(`Promo Coupon (${appliedOffer.code})`, margin + 4, y);
        doc.setFont("helvetica", "bold");
        doc.text(`- ${formatINR(validCouponDiscount)}`, pageWidth - margin - 4, y, { align: "right" });
        y += 6.5;
    }

    y += 2;

    // Total Payable Highlight Box
    doc.setFillColor(240, 253, 250); // teal-50
    doc.setDrawColor(153, 246, 228); // teal-200
    doc.roundedRect(margin, y, contentWidth, 15, 3, 3, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(28, 25, 23);
    doc.text("Total Payable Amount", margin + 5, y + 9.5);

    doc.setFontSize(13);
    doc.setTextColor(17, 94, 89); // teal-800
    doc.text(formatINR(netPayable), pageWidth - margin - 5, y + 9.8, { align: "right" });

    y += 24;

    // 6. POLICY & FOOTER NOTE
    doc.setFillColor(250, 248, 245);
    doc.setDrawColor(231, 229, 228);
    doc.roundedRect(margin, y, contentWidth, 16, 2.5, 2.5, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(87, 83, 78);
    doc.text("Your booking price is locked upon confirmation. Free cancellation is available 15 days prior to trip dispatch.", margin + 4, y + 6.5);
    doc.text("This is a computer-generated receipt from TripNest and does not require a physical signature.", margin + 4, y + 11.8);

    doc.save(`TripNest-Receipt-${bookingCode}.pdf`);
};