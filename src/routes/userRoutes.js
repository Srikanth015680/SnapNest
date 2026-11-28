
// import express from "express";

// import {
//     signup,
//     signin,
//     refresh,
//     logout,
//     getProfile,
//     updateProfile,
//     changePassword,
//     forgotPassword,
//     resetPassword
// } from "../controller/userController.js";

// import validate from "../middleware/validate.js";
// import authMiddleware from "../middleware/authMiddleware.js";
// import authLimiter from "../middleware/rateLimiter.js";

// import {
//     signupSchema,
//     signinSchema,
//     updateProfileSchema,
//     changePasswordSchema,
//     forgotPasswordSchema,
//     resetPasswordSchema
// } from "../validators/userValidator.js";

// const router = express.Router();


// // Signup
// router.post(
//     "/signup",
//     authLimiter,
//     validate(signupSchema),
//     signup
// );


// // Signin
// router.post(
//     "/signin",
//     authLimiter,
//     validate(signinSchema),
//     signin
// );


// // Refresh access token
// router.post(
//     "/refresh",
//     refresh
// );


// // Logout
// router.post(
//     "/logout",
//     logout
// );


// // Get user profile
// router.get(
//     "/profile",
//     authMiddleware,
//     getProfile
// );


// // Update user profile
// router.patch(
//     "/profile",
//     authMiddleware,
//     validate(updateProfileSchema),
//     updateProfile
// );


// // Change password
// router.patch(
//     "/change-password",
//     authMiddleware,
//     validate(changePasswordSchema),
//     changePassword
// );


// // Forgot password
// router.post(
//     "/forgot-password",
//     authLimiter,
//     validate(forgotPasswordSchema),
//     forgotPassword
// );


// // Reset password
// router.post(
//     "/reset-password",
//     authLimiter,
//     validate(resetPasswordSchema),
//     resetPassword
// );


// export default router;






















import express from "express";

import {
    signup,
    signin,
    refresh,
    logout,
    getProfile,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    followUser,
    unfollowUser
} from "../controller/userController.js";

import validate from "../middleware/validate.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authLimiter from "../middleware/rateLimiter.js";

import {
    signupSchema,
    signinSchema,
    updateProfileSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} from "../validators/userValidator.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User authentication, profile and social features
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     SignupRequest:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           minLength: 5
 *           example: johndoe
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *         password:
 *           type: string
 *           minLength: 8
 *           description: Must contain uppercase, lowercase, number and special character (@$!%*?&).
 *           example: Strong@123
 *
 *     SigninRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *         password:
 *           type: string
 *           example: Strong@123
 *
 *     UpdateProfileRequest:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         username:
 *           type: string
 *           minLength: 5
 *           example: johnupdated
 *         email:
 *           type: string
 *           format: email
 *           example: newemail@example.com
 *
 *     ChangePasswordRequest:
 *       type: object
 *       required:
 *         - currentPassword
 *         - newPassword
 *       properties:
 *         currentPassword:
 *           type: string
 *           example: OldPassword@123
 *         newPassword:
 *           type: string
 *           minLength: 8
 *           description: Must contain uppercase, lowercase, number and special character. Must differ from current password.
 *           example: NewPassword@123
 *
 *     ForgotPasswordRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *
 *     ResetPasswordRequest:
 *       type: object
 *       required:
 *         - token
 *         - newPassword
 *       properties:
 *         token:
 *           type: string
 *           example: password-reset-token
 *         newPassword:
 *           type: string
 *           minLength: 8
 *           description: Must contain uppercase, lowercase, number and special character.
 *           example: NewPassword@123
 *
 *     ApiMessage:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Operation completed successfully
 */

// Signup
/**
 * @swagger
 * /api/users/signup:
 *   post:
 *     summary: Register a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignupRequest'
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error or email/username already exists
 *       429:
 *         description: Too many requests
 */
router.post(
    "/signup",
    authLimiter,
    validate(signupSchema),
    signup
);

// Signin
/**
 * @swagger
 * /api/users/signin:
 *   post:
 *     summary: Sign in an existing user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SigninRequest'
 *     responses:
 *       200:
 *         description: Signin successful
 *       400:
 *         description: Invalid credentials or validation error
 *       429:
 *         description: Too many requests
 */
router.post(
    "/signin",
    authLimiter,
    validate(signinSchema),
    signin
);

// Refresh access token
/**
 * @swagger
 * /api/users/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Users]
 *     description: Uses the refresh token cookie to generate a new access token.
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *       401:
 *         description: Missing, invalid or expired refresh token
 */
router.post(
    "/refresh",
    refresh
);

// Logout
/**
 * @swagger
 * /api/users/logout:
 *   post:
 *     summary: Log out the current session
 *     tags: [Users]
 *     description: Revokes the refresh token for the current session.
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post(
    "/logout",
    logout
);

// Get user profile
/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *       401:
 *         description: Authentication required or invalid token
 */
router.get(
    "/profile",
    authMiddleware,
    getProfile
);

// Update user profile
/**
 * @swagger
 * /api/users/profile:
 *   patch:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error or duplicate email/username
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */
router.patch(
    "/profile",
    authMiddleware,
    validate(updateProfileSchema),
    updateProfile
);

// Change password
/**
 * @swagger
 * /api/users/change-password:
 *   patch:
 *     summary: Change account password
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Invalid current password or validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */
router.patch(
    "/change-password",
    authMiddleware,
    validate(changePasswordSchema),
    changePassword
);

// Follow a user
/**
 * @swagger
 * /api/users/{userId}/follow:
 *   post:
 *     summary: Follow another user
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to follow
 *     responses:
 *       200:
 *         description: User followed successfully
 *       400:
 *         description: Cannot follow yourself
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */
router.post(
    "/:userId/follow",
    authMiddleware,
    followUser
);

// Unfollow a user
/**
 * @swagger
 * /api/users/{userId}/follow:
 *   delete:
 *     summary: Unfollow a user
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to unfollow
 *     responses:
 *       200:
 *         description: User unfollowed successfully
 *       400:
 *         description: Cannot unfollow yourself
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */
router.delete(
    "/:userId/follow",
    authMiddleware,
    unfollowUser
);

// Forgot password
/**
 * @swagger
 * /api/users/forgot-password:
 *   post:
 *     summary: Request password reset email
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordRequest'
 *     responses:
 *       200:
 *         description: Password reset instructions processed
 *       400:
 *         description: Invalid email
 *       429:
 *         description: Too many requests
 */
router.post(
    "/forgot-password",
    authLimiter,
    validate(forgotPasswordSchema),
    forgotPassword
);

// Reset password
/**
 * @swagger
 * /api/users/reset-password:
 *   post:
 *     summary: Reset password using reset token
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid, expired or used reset token
 *       429:
 *         description: Too many requests
 */
router.post(
    "/reset-password",
    authLimiter,
    validate(resetPasswordSchema),
    resetPassword
);

export default router;
