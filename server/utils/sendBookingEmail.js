const nodemailer = require("nodemailer");

let transporterPromise = null;

const getTransporter = () => {
    if (transporterPromise) return transporterPromise;

    transporterPromise = (async () => {
        const hasRealSmtp = Boolean(process.env.SMTP_USER?.trim()) && Boolean(process.env.SMTP_PASS?.trim());

        if (hasRealSmtp) {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT) || 587,
                secure: Number(process.env.SMTP_PORT) === 465,
                auth: {
                    user: process.env.SMTP_USER.trim(),
                    pass: process.env.SMTP_PASS.trim(),
                },
            });

            await transporter.verify();
            console.log("SMTP connected:", process.env.SMTP_USER.trim());
            return transporter;
        }

        const testAccount = await nodemailer.createTestAccount();
        const testTransporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });

        console.log("Using Ethereal test inbox:", testAccount.user);
        return testTransporter;
    })().catch((err) => {
        transporterPromise = null;
        throw err;
    });

    return transporterPromise;
};

const formatINR = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (dateVal) => {
    if (!dateVal) return "N/A";
    return new Date(dateVal).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const EVENT_COPY = {
    CREATED: {
        subjectPrefix: "Booking Received",
        heading: (name) => `Hi ${name}, your trip request is received!`,
        intro: (pkgName) => `Thank you for booking with TripNest. Below is your reservation summary and fare breakdown for <strong>${pkgName}</strong>.`,
    },
    CONFIRMED: {
        subjectPrefix: "Booking Confirmed",
        heading: (name) => `Hi ${name}, your booking is confirmed!`,
        intro: (pkgName) => `Great news—your payment has been verified and your reservation for <strong>${pkgName}</strong> is officially confirmed.`,
    },
    CANCELLED: {
        subjectPrefix: "Booking Cancelled",
        heading: (name) => `Hi ${name}, your booking has been cancelled`,
        intro: (pkgName) => `Your reservation for <strong>${pkgName}</strong> has been marked as cancelled. Details are below for your records.`,
    },
};

const sendBookingEmail = async (booking, eventType = "CREATED") => {
    const recipientEmail = booking?.contactDetails?.email;
    if (!recipientEmail) return;

    const copy = EVENT_COPY[eventType] || EVENT_COPY.CREATED;
    const pkg = booking.package || {};
    const pkgName = pkg.name || "Tour Package";
    const travelerName = booking.contactDetails?.fullName || "Traveler";
    const travelers = Number(booking.numberOfTravelers || 1);

    const baseRate = Number(booking.basePricePerPerson || pkg.price || booking.pricePerPerson || 0);
    const baseFare = Number(booking.baseAmount || baseRate * travelers);
    const pkgDiscount = Number(booking.packageDiscount || 0);
    const couponDiscount = Number(booking.couponDiscount || 0);
    const totalAmount = Number(booking.totalAmount || 0);

    const badgeStyles = {
        Confirmed: { bg: "#DCFCE7", color: "#166534" },
        Cancelled: { bg: "#FFE4E6", color: "#9F1239" },
        Pending: { bg: "#FEF3C7", color: "#92400E" },
    };
    const badge = badgeStyles[booking.bookingStatus] || badgeStyles.Pending;

    const durationText = pkg.duration ? `${pkg.duration.days} Days / ${pkg.duration.nights} Nights` : "Custom Duration";

    const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8" /></head>
    <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1C1917;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF8F5;padding:32px 16px;">
            <tr>
                <td align="center">
                    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E7E5E4;">
                        <tr>
                            <td style="background-color:#0F766E;padding:28px 32px;border-bottom:4px solid #F59E0B;">
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td>
                                            <h1 style="margin:0;color:#FFFFFF;font-size:24px;font-weight:700;">TripNest</h1>
                                            <p style="margin:4px 0 0;color:#CCFBF1;font-size:12px;">Curated Escapes &amp; Seamless Journeys</p>
                                        </td>
                                        <td align="right" style="vertical-align:top;">
                                            <span style="display:inline-block;background-color:rgba(0,0,0,0.25);color:#FCD34D;padding:6px 12px;border-radius:8px;font-family:monospace;font-size:13px;font-weight:700;">
                                                ${booking.bookingCode}
                                            </span>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:28px 32px 16px;">
                                <h2 style="margin:0 0 8px;font-size:20px;color:#1C1917;">${copy.heading(travelerName)}</h2>
                                <p style="margin:0;font-size:14px;line-height:1.6;color:#57534E;">${copy.intro(pkgName)}</p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:8px 32px 20px;">
                                <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F6F3EE;border-radius:12px;padding:14px 16px;border:1px solid #E7E5E4;">
                                    <tr>
                                        <td style="font-size:12px;color:#57534E;">
                                            <strong>Reservation Status:</strong><br/>
                                            <span style="display:inline-block;margin-top:4px;padding:3px 10px;border-radius:999px;background-color:${badge.bg};color:${badge.color};font-weight:700;font-size:11px;">
                                                ${booking.bookingStatus}
                                            </span>
                                        </td>
                                        <td style="font-size:12px;color:#57534E;">
                                            <strong>Payment Mode:</strong><br/>
                                            <span style="display:inline-block;margin-top:4px;font-weight:700;color:#1C1917;">
                                                ${booking.paymentMethod} (${booking.paymentStatus})
                                            </span>
                                        </td>
                                    </tr>
                                </table>
                                ${eventType === "CANCELLED" && booking.cancellationReason ? `
                                <p style="margin:12px 0 0;padding:10px 14px;border-radius:10px;background-color:#FFF1F2;border:1px solid #FECDD3;color:#9F1239;font-size:12px;">
                                    <strong>Reason:</strong> ${booking.cancellationReason}
                                </p>` : ""}
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:0 32px 20px;">
                                <p style="margin:0 0 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#0F766E;">
                                    1. Package &amp; Trip Details
                                </p>
                                <table width="100%" cellpadding="6" cellspacing="0" style="font-size:13px;border-top:1px solid #F5F5F4;">
                                    <tr>
                                        <td style="color:#78716C;">Tour Package</td>
                                        <td align="right" style="font-weight:700;color:#1C1917;">${pkgName}</td>
                                    </tr>
                                    ${pkg.location ? `
                                    <tr>
                                        <td style="color:#78716C;">Destination</td>
                                        <td align="right" style="font-weight:600;color:#1C1917;text-transform:capitalize;">${pkg.location}</td>
                                    </tr>` : ""}
                                    <tr>
                                        <td style="color:#78716C;">Duration</td>
                                        <td align="right" style="font-weight:600;color:#1C1917;">${durationText}</td>
                                    </tr>
                                    <tr>
                                        <td style="color:#78716C;">Departure Date</td>
                                        <td align="right" style="font-weight:700;color:#0F766E;">${formatDate(booking.travelDate)}</td>
                                    </tr>
                                    <tr>
                                        <td style="color:#78716C;">Travelers</td>
                                        <td align="right" style="font-weight:600;color:#1C1917;">${travelers} ${travelers === 1 ? "Person" : "People"}</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:0 32px 24px;">
                                <p style="margin:0 0 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#0F766E;">
                                    2. Fare &amp; Payment Summary
                                </p>
                                <table width="100%" cellpadding="6" cellspacing="0" style="font-size:13px;border-top:1px solid #F5F5F4;">
                                    <tr>
                                        <td style="color:#78716C;">Base Fare (${formatINR(baseRate)} &times; ${travelers})</td>
                                        <td align="right" style="font-weight:600;color:#1C1917;">${formatINR(baseFare)}</td>
                                    </tr>
                                    ${pkgDiscount > 0 ? `
                                    <tr>
                                        <td style="color:#0F766E;font-weight:600;">Package Discount Applied</td>
                                        <td align="right" style="color:#0F766E;font-weight:600;">- ${formatINR(pkgDiscount)}</td>
                                    </tr>` : ""}
                                    ${booking.couponCode && couponDiscount > 0 ? `
                                    <tr>
                                        <td style="color:#047857;font-weight:600;">Promo Coupon (${booking.couponCode})</td>
                                        <td align="right" style="color:#047857;font-weight:600;">- ${formatINR(couponDiscount)}</td>
                                    </tr>` : ""}
                                </table>

                                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;background-color:#F0FDFA;border:1px solid #99F6E4;border-radius:12px;padding:14px 16px;">
                                    <tr>
                                        <td style="font-size:14px;font-weight:700;color:#134E4A;">
                                            ${booking.paymentStatus === "Refunded" ? "Refundable Amount" : "Total Payable Amount"}
                                        </td>
                                        <td align="right" style="font-size:18px;font-weight:700;color:#0F766E;">${formatINR(totalAmount)}</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr>
                            <td style="background-color:#F6F3EE;padding:18px 32px;border-top:1px solid #E7E5E4;text-align:center;font-size:12px;color:#78716C;">
                                Need help with your itinerary? Reply to this email or quote reference <strong>${booking.bookingCode}</strong>.
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;

    const transporter = await getTransporter();
    const senderAddress =
        process.env.MAIL_FROM ||
        (process.env.SMTP_USER?.trim()
            ? `"TripNest" <${process.env.SMTP_USER.trim()}>`
            : '"TripNest" <noreply@tripnest.test>');

    const info = await transporter.sendMail({
        from: senderAddress,
        to: recipientEmail,
        subject: `TripNest ${copy.subjectPrefix} — ${pkgName} (${booking.bookingCode})`,
        html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
        console.log("Preview booking email here:", previewUrl);
    }
};

module.exports = { sendBookingEmail };