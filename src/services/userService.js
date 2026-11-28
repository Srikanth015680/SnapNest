
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";

import {
    createUser,
    findUserByEmail,
    findUserByUsername,
    findUserById,
    updateUser,
    followUser as followUserRepo,
    unfollowUser as unfollowUserRepo
} from "../repositories/userRepo.js";

import {
    createRefreshToken,
    findRefreshToken,
    replaceRefreshToken,
    revokeAllUserRefreshTokens,
    revokeRefreshToken
} from "../repositories/refreshTokenRepo.js";

import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} from "../utils/token.js";

import {
    createPasswordResetToken,
    markPasswordResetTokenAsUsed,
    deleteUserPasswordResetTokens
} from "../repositories/passwordResetTokenRepo.js";

import {
    sendPasswordResetEmail
} from "./emailService.js";


// Signup
export const signup = async (userData) => {
    const { username, email, password } = userData;

    const existingEmail = await findUserByEmail(email);

    if (existingEmail) {
        throw new Error("Email already registered");
    }

    const existingUsername = await findUserByUsername(username);

    if (existingUsername) {
        throw new Error("Username already taken");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await createUser({
        username,
        email,
        password: hashedPassword
    });

    return {
        _id: user._id,
        username: user.username,
        email: user.email
    };
};


// Signin
export const signin = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken();
    const tokenHash = hashRefreshToken(refreshToken);

    await createRefreshToken({
        user: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return {
        user: {
            _id: user._id,
            username: user.username,
            email: user.email
        },
        accessToken,
        refreshToken
    };
};


// Refresh session with atomic token rotation
export const refreshSession = async (refreshToken) => {
    if (!refreshToken) {
        throw new Error("Refresh token required");
    }

    const oldTokenHash = hashRefreshToken(refreshToken);
    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRefreshToken);

    const session = await mongoose.startSession();

    let result;
    let reuseDetected = false;
    let userId = null;

    try {
        await session.withTransaction(async () => {
            const storedToken = await findRefreshToken(
                oldTokenHash,
                session
            );

            if (!storedToken) {
                throw new Error("Invalid refresh token");
            }

            userId = storedToken.user;

            if (storedToken.revokedAt) {
                reuseDetected = true;
                throw new Error("Refresh token reuse detected");
            }

            if (storedToken.expiresAt <= new Date()) {
                throw new Error(
                    "Refresh token expired. Please sign in again."
                );
            }

            const revokedToken = await replaceRefreshToken(
                oldTokenHash,
                newTokenHash,
                session
            );

            if (!revokedToken) {
                reuseDetected = true;
                throw new Error("Refresh token reuse detected");
            }

            await createRefreshToken(
                {
                    user: storedToken.user,
                    tokenHash: newTokenHash,
                    expiresAt: new Date(
                        Date.now() + 7 * 24 * 60 * 60 * 1000
                    )
                },
                session
            );

            const accessToken = generateAccessToken(storedToken.user);

            result = {
                accessToken,
                refreshToken: newRefreshToken
            };
        });

        return result;

    } catch (error) {
        if (reuseDetected && userId) {
            await revokeAllUserRefreshTokens(userId);

            throw new Error(
                "Refresh token reuse detected. Please sign in again."
            );
        }

        throw error;

    } finally {
        await session.endSession();
    }
};


// Logout
export const logoutSession = async (refreshToken) => {
    if (!refreshToken) {
        return;
    }

    const tokenHash = hashRefreshToken(refreshToken);

    await revokeRefreshToken(tokenHash);
};


// Follow a user
export const followUser = async (userId, targetUserId) => {
    if (userId.toString() === targetUserId.toString()) {
        throw new Error("You cannot follow yourself");
    }

    const targetUser = await findUserById(targetUserId);

    if (!targetUser) {
        throw new Error("User not found");
    }

    const updatedTargetUser = await followUserRepo(
        userId,
        targetUserId
    );

    if (!updatedTargetUser) {
        throw new Error("Failed to follow user");
    }

    return {
        userId: updatedTargetUser._id,
        username: updatedTargetUser.username,
        followersCount: updatedTargetUser.followers.length,
        isFollowing: true
    };
};


// Unfollow a user
export const unfollowUser = async (userId, targetUserId) => {
    if (userId.toString() === targetUserId.toString()) {
        throw new Error("You cannot unfollow yourself");
    }

    const targetUser = await findUserById(targetUserId);

    if (!targetUser) {
        throw new Error("User not found");
    }

    const updatedTargetUser = await unfollowUserRepo(
        userId,
        targetUserId
    );

    if (!updatedTargetUser) {
        throw new Error("Failed to unfollow user");
    }

    return {
        userId: updatedTargetUser._id,
        username: updatedTargetUser.username,
        followersCount: updatedTargetUser.followers.length,
        isFollowing: false
    };
};


// Update user profile
export const updateProfile = async (userId, profileData) => {
    const { username, email } = profileData;

    if (username) {
        const existingUsername = await findUserByUsername(username);

        if (
            existingUsername &&
            existingUsername._id.toString() !== userId.toString()
        ) {
            throw new Error("Username already taken");
        }
    }

    if (email) {
        const existingEmail = await findUserByEmail(email);

        if (
            existingEmail &&
            existingEmail._id.toString() !== userId.toString()
        ) {
            throw new Error("Email already registered");
        }
    }

    const updatedUser = await updateUser(userId, profileData);

    if (!updatedUser) {
        throw new Error("User not found");
    }

    return {
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt
    };
};


// Change password
export const changePassword = async (
    userId,
    currentPassword,
    newPassword
) => {
    const user = await findUserById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    const isPasswordValid = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Current password is incorrect");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const updatedUser = await updateUser(userId, {
        password: hashedPassword
    });

    if (!updatedUser) {
        throw new Error("Failed to update password");
    }

    await revokeAllUserRefreshTokens(userId);

    return {
        message: "Password changed successfully. Please sign in again."
    };
};


// Forgot password
export const forgotPassword = async (email) => {
    const user = await findUserByEmail(email);

    const message =
        "If an account with that email exists, a password reset link has been sent.";

    // Do not reveal whether an account exists.
    if (!user) {
        return { message };
    }

    // Remove previous reset tokens.
    await deleteUserPasswordResetTokens(user._id);

    // Generate secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token.
    const tokenHash = hashRefreshToken(resetToken);

    await createPasswordResetToken({
        user: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });

    // Generate frontend reset link.
    const resetLink =
        `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    // Send reset email.
    await sendPasswordResetEmail(user.email, resetLink);

    return { message };
};


// Reset password
export const resetPassword = async (token, newPassword) => {
    const tokenHash = hashRefreshToken(token);

    // Hash the new password before starting the transaction.
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {

            // 1. Validate and consume the reset token.
            const resetToken = await markPasswordResetTokenAsUsed(
                tokenHash,
                session
            );

            if (!resetToken) {
                throw new Error(
                    "Invalid or expired password reset link"
                );
            }

            const userId = resetToken.user;

            // 2. Update the user's password.
            const updatedUser = await updateUser(
                userId,
                { password: hashedPassword },
                session
            );

            if (!updatedUser) {
                throw new Error("User not found");
            }

            // 3. Revoke all existing refresh-token sessions.
            await revokeAllUserRefreshTokens(
                userId,
                session
            );

            // 4. Delete all password-reset tokens belonging to the user.
            await deleteUserPasswordResetTokens(
                userId,
                session
            );
        });

        return {
            message: "Password reset successfully. Please sign in again."
        };

    } finally {
        await session.endSession();
    }
};
