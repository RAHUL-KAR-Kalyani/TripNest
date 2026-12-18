const nodemailer = require("nodemailer");

let transporterPromise = null;

const getTransporter = () => {
    if (transporterPromise) return transporterPromise;

    transporterPromise = (async () => {
        const hasRealSmtp =
            Boolean(process.env.SMTP_USER?.trim()) &&
            Boolean(process.env.SMTP_PASS?.trim());

        if (hasRealSmtp) {
            return nodemailer.createTransport({
                host: process.env.SMTP_HOST || "smtp.gmail.com",
                port: Number(process.env.SMTP_PORT) || 587,
                secure: Number(process.env.SMTP_PORT) === 465,
                auth: {
                    user: process.env.SMTP_USER.trim(),
                    pass: process.env.SMTP_PASS.trim(),
                },
            });
        }

        const testAccount = await nodemailer.createTestAccount();
        return nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    })().catch((err) => {
        transporterPromise = null;
        throw err;
    });

    return transporterPromise;
};

const sendResetPasswordEmail = async ({ email, name, resetUrl }) => {
    const transporter = await getTransporter();
    const senderAddress =
        process.env.MAIL_FROM ||
        (process.env.SMTP_USER?.trim()
            ? `"TripNest" <${process.env.SMTP_USER.trim()}>`
            : '"TripNest" <noreply@tripnest.test>');

    const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8" /></head>
    <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1C1917;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
            <tr>
                <td align="center">
                    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E7E5E4;">
                        <tr>
                            <td style="background-color:#0F766E;padding:24px 32px;border-bottom:4px solid #F59E0B;">
                                <h1 style="margin:0;color:#FFFFFF;font-size:22px;font-weight:700;">TripNest</h1>
                                <p style="margin:4px 0 0;color:#CCFBF1;font-size:12px;">Account Security</p>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:28px 32px;">
                                <h2 style="margin:0 0 10px;font-size:19px;color:#1C1917;">Reset your password</h2>
                                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#57534E;">
                                    Hi ${name || "Explorer"}, we received a request to reset your TripNest password. Click the button below to set a new password. This link expires in <strong>15 minutes</strong>.
                                </p>
                                <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background-color:#0F766E;color:#FFFFFF;text-decoration:none;border-radius:10px;font-size:14px;font-weight:700;">
                                    Reset Password
                                </a>
                                <p style="margin:22px 0 0;font-size:12px;line-height:1.5;color:#78716C;">
                                    If you did not request a password reset, you can safely ignore this email.
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;

    const info = await transporter.sendMail({
        from: senderAddress,
        to: email,
        subject: "TripNest — Reset Your Password",
        text: `Hi ${name || "Explorer"}, reset your TripNest password using this link (valid for 15 minutes): ${resetUrl}`,
        html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
        console.log("Preview reset password email:", previewUrl);
    }
};

module.exports = { sendResetPasswordEmail };