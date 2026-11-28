
import { z } from "zod";

// Reusable password validation
const passwordSchema = z.string()
    .min(8, "Password must contain at least 8 characters")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[0-9]/, "Password must contain a number")
    .regex(
        /[@$!%*?&]/,
        "Password must contain a special character"
    );

// Signup validation
export const signupSchema = z.object({
    username: z.string()
        .trim()
        .min(5, "Username must contain at least 5 characters"),

    email: z.string()
        .trim()
        .email("Invalid email format")
        .toLowerCase(),

    password: passwordSchema
}).strict();

// Signin validation
export const signinSchema = z.object({
    email: z.string()
        .trim()
        .email("Invalid email format")
        .toLowerCase(),

    password: z.string()
        .min(1, "Password is required")
}).strict();

// Update user profile validation
export const updateProfileSchema = z.object({
    username: z.string()
        .trim()
        .min(5, "Username must contain at least 5 characters")
        .optional(),

    email: z.string()
        .trim()
        .email("Invalid email format")
        .toLowerCase()
        .optional()
})
.strict()
.refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required"
    }
);

// Change password validation
export const changePasswordSchema = z.object({
    currentPassword: z.string()
        .min(1, "Current password is required"),

    newPassword: passwordSchema
})
.strict()
.refine(
    (data) => data.currentPassword !== data.newPassword,
    {
        message: "New password must be different from current password",
        path: ["newPassword"]
    }
);

// Forgot password validation
export const forgotPasswordSchema = z.object({
    email: z.string()
        .trim()
        .email("Invalid email format")
        .toLowerCase()
}).strict();

// Reset password validation
export const resetPasswordSchema = z.object({
    token: z.string()
        .min(1, "Reset token is required"),

    newPassword: passwordSchema
}).strict();
