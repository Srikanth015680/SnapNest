
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { sendMock } = vi.hoisted(() => ({
    sendMock: vi.fn()
}));

vi.mock("../src/config/email.js", () => ({
    resend: {
        emails: {
            send: sendMock
        }
    },
    EMAIL_FROM: "test@imagegram.com"
}));

import { sendPasswordResetEmail } from "../src/services/emailService.js";

describe("Email Service", () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // ==========================================
    // SUCCESSFUL EMAIL SENDING
    // ==========================================

    it("should send a password reset email successfully", async () => {
        const responseData = {
            id: "email_12345"
        };

        sendMock.mockResolvedValue({
            data: responseData,
            error: null
        });

        const result = await sendPasswordResetEmail(
            "user@example.com",
            "https://imagegram.com/reset/token123"
        );

        expect(result).toEqual(responseData);
        expect(sendMock).toHaveBeenCalledTimes(1);
    });

    it("should use the correct sender email", async () => {
        sendMock.mockResolvedValue({
            data: { id: "email_123" },
            error: null
        });

        await sendPasswordResetEmail(
            "user@example.com",
            "https://imagegram.com/reset/token123"
        );

        expect(sendMock).toHaveBeenCalledWith(
            expect.objectContaining({
                from: "test@imagegram.com"
            })
        );
    });

    it("should send the email to the correct recipient", async () => {
        sendMock.mockResolvedValue({
            data: { id: "email_123" },
            error: null
        });

        await sendPasswordResetEmail(
            "user@example.com",
            "https://imagegram.com/reset/token123"
        );

        expect(sendMock).toHaveBeenCalledWith(
            expect.objectContaining({
                to: "user@example.com"
            })
        );
    });

    it("should use the correct email subject", async () => {
        sendMock.mockResolvedValue({
            data: { id: "email_123" },
            error: null
        });

        await sendPasswordResetEmail(
            "user@example.com",
            "https://imagegram.com/reset/token123"
        );

        expect(sendMock).toHaveBeenCalledWith(
            expect.objectContaining({
                subject: "Reset Your ImageGram Password"
            })
        );
    });

    it("should include the reset link in the HTML email", async () => {
        const resetLink = "https://imagegram.com/reset/token123";

        sendMock.mockResolvedValue({
            data: { id: "email_123" },
            error: null
        });

        await sendPasswordResetEmail(
            "user@example.com",
            resetLink
        );

        const emailOptions = sendMock.mock.calls[0][0];

        expect(emailOptions.html).toContain(resetLink);
        expect(emailOptions.html).toContain("Password Reset Request");
        expect(emailOptions.html).toContain("Reset Password");
        expect(emailOptions.html).toContain("15 minutes");
    });

    it("should include the reset link in the plain-text email", async () => {
        const resetLink = "https://imagegram.com/reset/token123";

        sendMock.mockResolvedValue({
            data: { id: "email_123" },
            error: null
        });

        await sendPasswordResetEmail(
            "user@example.com",
            resetLink
        );

        const emailOptions = sendMock.mock.calls[0][0];

        expect(emailOptions.text).toContain(resetLink);
        expect(emailOptions.text).toContain("Password Reset Request");
        expect(emailOptions.text).toContain("15 minutes");
    });

    it("should return the response data from Resend", async () => {
        const responseData = {
            id: "email_67890",
            from: "test@imagegram.com"
        };

        sendMock.mockResolvedValue({
            data: responseData,
            error: null
        });

        const result = await sendPasswordResetEmail(
            "user@example.com",
            "https://imagegram.com/reset/token123"
        );

        expect(result).toEqual(responseData);
    });

    // ==========================================
    // INPUT VALIDATION
    // ==========================================

    it("should reject when email is missing", async () => {
        await expect(
            sendPasswordResetEmail(
                undefined,
                "https://imagegram.com/reset/token123"
            )
        ).rejects.toThrow("Email and reset link are required");

        expect(sendMock).not.toHaveBeenCalled();
    });

    it("should reject when reset link is missing", async () => {
        await expect(
            sendPasswordResetEmail(
                "user@example.com",
                undefined
            )
        ).rejects.toThrow("Email and reset link are required");

        expect(sendMock).not.toHaveBeenCalled();
    });

    it("should reject when both email and reset link are missing", async () => {
        await expect(
            sendPasswordResetEmail(undefined, undefined)
        ).rejects.toThrow("Email and reset link are required");

        expect(sendMock).not.toHaveBeenCalled();
    });

    it("should reject when email and reset link are empty strings", async () => {
        await expect(
            sendPasswordResetEmail("", "")
        ).rejects.toThrow("Email and reset link are required");

        expect(sendMock).not.toHaveBeenCalled();
    });

    // ==========================================
    // RESEND API ERROR HANDLING
    // ==========================================

    it("should throw an error when Resend returns an API error", async () => {
        const resendError = {
            message: "Invalid API key"
        };

        sendMock.mockResolvedValue({
            data: null,
            error: resendError
        });

        const consoleErrorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        await expect(
            sendPasswordResetEmail(
                "user@example.com",
                "https://imagegram.com/reset/token123"
            )
        ).rejects.toThrow("Invalid API key");

        expect(consoleErrorSpy).toHaveBeenCalledWith(
            "Resend email error:",
            resendError
        );
    });

    it("should use the fallback error message when Resend error has no message", async () => {
        sendMock.mockResolvedValue({
            data: null,
            error: {}
        });

        vi.spyOn(console, "error").mockImplementation(() => {});

        await expect(
            sendPasswordResetEmail(
                "user@example.com",
                "https://imagegram.com/reset/token123"
            )
        ).rejects.toThrow("Failed to send password reset email");
    });

    it("should not send an email when input validation fails", async () => {
        await expect(
            sendPasswordResetEmail(null, null)
        ).rejects.toThrow();

        expect(sendMock).not.toHaveBeenCalled();
    });
});
