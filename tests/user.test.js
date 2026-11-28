
import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from "vitest";

import request from "supertest";
import bcrypt from "bcrypt";
import crypto from "crypto";

import app from "../src/app.js";
import User from "../src/schema/user.js";
import PasswordResetToken from "../src/schema/passwordResetToken.js";
import RefreshToken from "../src/schema/refreshToken.js";

vi.mock("../src/services/emailService.js", () => ({
    sendPasswordResetEmail: vi.fn().mockResolvedValue({
        id: "test-email-id"
    })
}));

import {
    sendPasswordResetEmail
} from "../src/services/emailService.js";

describe("User Authentication API", () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    // Test 1: Reject signup with missing fields
    it("should reject signup when required fields are missing", async () => {
        const response = await request(app)
            .post("/api/users/signup")
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // Test 2: Reject signin with missing fields
    it("should reject signin with missing fields", async () => {
        const response = await request(app)
            .post("/api/users/signin")
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // Test 3: Successfully register a user
    it("should register a new user successfully", async () => {
        const userData = {
            username: "testuser123",
            email: "testuser@example.com",
            password: "StrongPass123!"
        };

        const response = await request(app)
            .post("/api/users/signup")
            .send(userData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("User registered successfully");

        expect(response.body.data.username).toBe(userData.username);
        expect(response.body.data.email).toBe(userData.email);
        expect(response.body.data.password).toBeUndefined();

        const savedUser = await User.findOne({
            email: userData.email
        });

        expect(savedUser).not.toBeNull();
        expect(savedUser.password).not.toBe(userData.password);

        const passwordMatches = await bcrypt.compare(
            userData.password,
            savedUser.password
        );

        expect(passwordMatches).toBe(true);
    });

    // Test 4: Reject duplicate email
    it("should reject signup with an already registered email", async () => {
        const userData = {
            username: "duplicateuser",
            email: "duplicate@example.com",
            password: "StrongPass123!"
        };

        const firstResponse = await request(app)
            .post("/api/users/signup")
            .send(userData);

        expect(firstResponse.status).toBe(201);

        const secondResponse = await request(app)
            .post("/api/users/signup")
            .send({
                username: "anotheruser",
                email: "duplicate@example.com",
                password: "StrongPass123!"
            });

        expect(secondResponse.status).toBe(400);
        expect(secondResponse.body.success).toBe(false);
    });

    // Test 5: Successfully signin an existing user
    it("should signin an existing user successfully", async () => {
        const userData = {
            username: "signinuser",
            email: "signin@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const response = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Login successful");

        expect(response.body.data.user.email).toBe(userData.email);
        expect(response.body.data.accessToken).toBeDefined();
        expect(response.body.data.user.password).toBeUndefined();
    });

    // Test 6: Reject signin with incorrect password
    it("should reject signin with an incorrect password", async () => {
        const userData = {
            username: "wrongpassuser",
            email: "wrongpass@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const response = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: "WrongPass123!"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.data).toBeUndefined();
    });

    // Test 7: Reject signin with an unregistered email
    it("should reject signin when the email is not registered", async () => {
        const response = await request(app)
            .post("/api/users/signin")
            .send({
                email: "unknown@example.com",
                password: "StrongPass123!"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 8: Successfully access protected profile
    it("should return the user profile with a valid access token", async () => {
        const userData = {
            username: "profileuser",
            email: "profile@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        const accessToken = signinResponse.body.data.accessToken;

        const response = await request(app)
            .get("/api/users/profile")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe(userData.email);
        expect(response.body.data.username).toBe(userData.username);
        expect(response.body.data.password).toBeUndefined();
    });

    // Test 9: Reject profile access without token
    it("should reject profile access without an access token", async () => {
        const response = await request(app)
            .get("/api/users/profile");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 10: Successfully update profile
    it("should update the username with a valid access token", async () => {
        const userData = {
            username: "updateuser",
            email: "update@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        const accessToken = signinResponse.body.data.accessToken;

        const response = await request(app)
            .patch("/api/users/profile")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                username: "updateduser"
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        const updatedUser = await User.findOne({
            email: userData.email
        });

        expect(updatedUser.username).toBe("updateduser");
    });

    // Test 11: Reject profile update without token
    it("should reject profile update without an access token", async () => {
        const response = await request(app)
            .patch("/api/users/profile")
            .send({
                username: "updateduser"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 12: Reject invalid profile update
    it("should reject profile update with an invalid username", async () => {
        const userData = {
            username: "invaliduser",
            email: "invalid@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        const accessToken = signinResponse.body.data.accessToken;

        const response = await request(app)
            .patch("/api/users/profile")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                username: "abc"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // Test 13: Successfully change password
    it("should change password successfully", async () => {
        const userData = {
            username: "passworduser",
            email: "password@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        const accessToken = signinResponse.body.data.accessToken;

        const response = await request(app)
            .patch("/api/users/change-password")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                currentPassword: userData.password,
                newPassword: "NewStrongPass123!"
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        const savedUser = await User.findOne({
            email: userData.email
        });

        const passwordMatches = await bcrypt.compare(
            "NewStrongPass123!",
            savedUser.password
        );

        expect(passwordMatches).toBe(true);

        const oldPasswordResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        expect(oldPasswordResponse.status).toBe(401);

        const newPasswordResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: "NewStrongPass123!"
            });

        expect(newPasswordResponse.status).toBe(200);
    });

    // Test 14: Reject password change with incorrect current password
    it("should reject password change with an incorrect current password", async () => {
        const userData = {
            username: "wrongcurrentuser",
            email: "wrongcurrent@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        const accessToken = signinResponse.body.data.accessToken;

        const response = await request(app)
            .patch("/api/users/change-password")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                currentPassword: "WrongCurrent123!",
                newPassword: "NewStrongPass123!"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);

        const savedUser = await User.findOne({
            email: userData.email
        });

        const oldPasswordStillWorks = await bcrypt.compare(
            userData.password,
            savedUser.password
        );

        expect(oldPasswordStillWorks).toBe(true);
    });

    // Test 15: Reject password change without authentication
    it("should reject password change without an access token", async () => {
        const response = await request(app)
            .patch("/api/users/change-password")
            .send({
                currentPassword: "StrongPass123!",
                newPassword: "NewStrongPass123!"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 16: Forgot password with an unregistered email
    it("should return a generic response for an unregistered email", async () => {
        const response = await request(app)
            .post("/api/users/forgot-password")
            .send({
                email: "unknownforgot@example.com"
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "If an account with that email exists, a password reset link has been sent."
        );

        expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    // Test 17: Forgot password with a registered email
    it("should create a hashed reset token and send a reset email", async () => {
        const userData = {
            username: "forgotuser",
            email: "forgot@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const response = await request(app)
            .post("/api/users/forgot-password")
            .send({
                email: userData.email
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);

        const emailArguments = sendPasswordResetEmail.mock.calls[0];

        expect(emailArguments[0]).toBe(userData.email);
        expect(emailArguments[1]).toContain("/reset-password?token=");

        const resetLink = emailArguments[1];
        const resetToken = new URL(resetLink).searchParams.get("token");

        expect(resetToken).toBeDefined();
        expect(resetToken).toHaveLength(64);

        const savedUser = await User.findOne({
            email: userData.email
        });

        const savedResetToken = await PasswordResetToken.findOne({
            user: savedUser._id
        });

        expect(savedResetToken).not.toBeNull();
        expect(savedResetToken.tokenHash).not.toBe(resetToken);

        const expectedHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        expect(savedResetToken.tokenHash).toBe(expectedHash);

        const remainingTime =
            savedResetToken.expiresAt.getTime() - Date.now();

        expect(remainingTime).toBeGreaterThan(0);
        expect(remainingTime).toBeLessThanOrEqual(15 * 60 * 1000);
    });

    // Test 18: Successfully reset password and revoke old sessions
    it("should reset password with a valid token and revoke refresh sessions", async () => {
        const userData = {
            username: "resetuser",
            email: "reset@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        // Create an existing refresh-token session.
        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        expect(signinResponse.status).toBe(200);

        const savedUser = await User.findOne({
            email: userData.email
        });

        const activeSession = await RefreshToken.findOne({
            user: savedUser._id,
            revokedAt: null
        });

        expect(activeSession).not.toBeNull();

        // Request password reset.
        const forgotResponse = await request(app)
            .post("/api/users/forgot-password")
            .send({
                email: userData.email
            });

        expect(forgotResponse.status).toBe(200);

        const resetLink = sendPasswordResetEmail.mock.calls[0][1];
        const resetToken = new URL(resetLink).searchParams.get("token");

        // Reset password.
        const resetResponse = await request(app)
            .post("/api/users/reset-password")
            .send({
                token: resetToken,
                newPassword: "NewStrongPass123!"
            });

        expect(resetResponse.status).toBe(200);
        expect(resetResponse.body.success).toBe(true);

        expect(resetResponse.body.message).toBe(
            "Password reset successfully. Please sign in again."
        );

        // Verify new password is stored as a hash.
        const updatedUser = await User.findById(savedUser._id);

        const newPasswordMatches = await bcrypt.compare(
            "NewStrongPass123!",
            updatedUser.password
        );

        expect(newPasswordMatches).toBe(true);

        // Verify old password no longer works.
        const oldSigninResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: userData.password
            });

        expect(oldSigninResponse.status).toBe(401);

        // Check sessions BEFORE signing in again.
        const activeSessions = await RefreshToken.countDocuments({
            user: savedUser._id,
            revokedAt: null
        });

        expect(activeSessions).toBe(0);

        // Verify reset tokens were deleted.
        const remainingResetTokens = await PasswordResetToken.countDocuments({
            user: savedUser._id
        });

        expect(remainingResetTokens).toBe(0);

        // Verify new password works.
        const newSigninResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email: userData.email,
                password: "NewStrongPass123!"
            });

        expect(newSigninResponse.status).toBe(200);
    });

    // Test 19: Reject invalid reset token
    it("should reject an invalid password reset token", async () => {
        const response = await request(app)
            .post("/api/users/reset-password")
            .send({
                token: "invalid-reset-token",
                newPassword: "NewStrongPass123!"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Invalid or expired password reset link"
        );
    });

    // Test 20: Reject expired reset token
    it("should reject an expired password reset token", async () => {
        const userData = {
            username: "expireduser",
            email: "expired@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        await request(app)
            .post("/api/users/forgot-password")
            .send({
                email: userData.email
            });

        const resetLink = sendPasswordResetEmail.mock.calls[0][1];
        const resetToken = new URL(resetLink).searchParams.get("token");

        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        await PasswordResetToken.updateOne(
            { tokenHash },
            {
                $set: {
                    expiresAt: new Date(Date.now() - 60 * 1000)
                }
            }
        );

        const response = await request(app)
            .post("/api/users/reset-password")
            .send({
                token: resetToken,
                newPassword: "NewStrongPass123!"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Invalid or expired password reset link"
        );
    });

    // Test 21: Reject reused reset token
    it("should reject a password reset token that has already been used", async () => {
        const userData = {
            username: "reuseduser",
            email: "reused@example.com",
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        await request(app)
            .post("/api/users/forgot-password")
            .send({
                email: userData.email
            });

        const resetLink = sendPasswordResetEmail.mock.calls[0][1];
        const resetToken = new URL(resetLink).searchParams.get("token");

        // First reset should succeed.
        const firstResponse = await request(app)
            .post("/api/users/reset-password")
            .send({
                token: resetToken,
                newPassword: "NewStrongPass123!"
            });

        expect(firstResponse.status).toBe(200);

        // Second reset using the same token should fail.
        const secondResponse = await request(app)
            .post("/api/users/reset-password")
            .send({
                token: resetToken,
                newPassword: "AnotherStrongPass123!"
            });

        expect(secondResponse.status).toBe(400);
        expect(secondResponse.body.success).toBe(false);
        expect(secondResponse.body.message).toBe(
            "Invalid or expired password reset link"
        );

        // Verify password was not changed a second time.
        const savedUser = await User.findOne({
            email: userData.email
        });

        const firstNewPasswordWorks = await bcrypt.compare(
            "NewStrongPass123!",
            savedUser.password
        );

        expect(firstNewPasswordWorks).toBe(true);
    });
});
