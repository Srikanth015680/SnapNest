
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Generate access token (15 minutes)
export const generateAccessToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );
};

// Generate refresh token (7 days)
export const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token using SHA-256
export const hashRefreshToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};
