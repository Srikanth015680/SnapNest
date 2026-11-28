
import rateLimit from "express-rate-limit";

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes

    limit: 100, // Maximum 100 requests per IP

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many authentication attempts. Please try again after 15 minutes."
    }
});

export default authLimiter;
