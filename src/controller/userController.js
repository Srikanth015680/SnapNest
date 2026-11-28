
import {
    signup as signupService,
    signin as signinService,
    refreshSession,
    logoutSession,
    updateProfile as updateProfileService,
    changePassword as changePasswordService,
    forgotPassword as forgotPasswordService,
    resetPassword as resetPasswordService,
    followUser as followUserService,
    unfollowUser as unfollowUserService
} from "../services/userService.js";

// Refresh token cookie configuration
const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/users",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

// Cookie options for clearing
const clearRefreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/users"
};

// Signup
export const signup = async (req, res) => {
    try {
        const user = await signupService(req.body);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Signin
export const signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await signinService(email, password);

        res.cookie(
            "refreshToken",
            result.refreshToken,
            refreshCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: result.user,
                accessToken: result.accessToken
            }
        });
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

// Refresh access token
export const refresh = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        const result = await refreshSession(refreshToken);

        res.cookie(
            "refreshToken",
            result.refreshToken,
            refreshCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: {
                accessToken: result.accessToken
            }
        });
    } catch (error) {
        res.clearCookie(
            "refreshToken",
            clearRefreshCookieOptions
        );

        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

// Logout
export const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        await logoutSession(refreshToken);

        res.clearCookie(
            "refreshToken",
            clearRefreshCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get user profile
export const getProfile = async (req, res) => {
    try {
        const user = req.user;

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            data: {
                _id: user._id,
                username: user.username,
                email: user.email,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update user profile
export const updateProfile = async (req, res) => {
    try {
        const updatedUser = await updateProfileService(
            req.user._id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser
        });
    } catch (error) {
        const statusCode = error.code === 11000 ? 409 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.code === 11000
                ? "Username or email already exists"
                : error.message
        });
    }
};

// Follow a user
export const followUser = async (req, res) => {
    try {
        const result = await followUserService(
            req.user._id,
            req.params.userId
        );

        return res.status(200).json({
            success: true,
            message: "User followed successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.message === "User not found"
            ? 404
            : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

// Unfollow a user
export const unfollowUser = async (req, res) => {
    try {
        const result = await unfollowUserService(
            req.user._id,
            req.params.userId
        );

        return res.status(200).json({
            success: true,
            message: "User unfollowed successfully",
            data: result
        });
    } catch (error) {
        const statusCode = error.message === "User not found"
            ? 404
            : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

// Change password
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const result = await changePasswordService(
            req.user._id,
            currentPassword,
            newPassword
        );

        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Forgot password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const result = await forgotPasswordService(email);

        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request"
        });
    }
};

// Reset password
export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        const result = await resetPasswordService(
            token,
            newPassword
        );

        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
