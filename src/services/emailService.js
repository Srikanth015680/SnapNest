
import { resend, EMAIL_FROM } from "../config/email.js";

// Send password reset email
export const sendPasswordResetEmail = async (email, resetLink) => {
    if (!email || !resetLink) {
        throw new Error("Email and reset link are required");
    }

    const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: email,
        subject: "Reset Your ImageGram Password",

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
                <h2>Password Reset Request</h2>
                <p>We received a request to reset your ImageGram password.</p>
                <p>Click below to reset your password:</p>

                <a href="${resetLink}"
                   style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:5px;">
                    Reset Password
                </a>

                <p>This link expires in 15 minutes.</p>
                <p>If you did not request a password reset, ignore this email.</p>
            </div>
        `,

        text: `
Password Reset Request

Open this link to reset your password:
${resetLink}

This link expires in 15 minutes.

If you did not request a password reset, ignore this email.
        `
    });

    if (error) {
        console.error("Resend email error:", error);
        throw new Error(error.message || "Failed to send password reset email");
    }

    return data;
};
