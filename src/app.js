
import express from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import swaggerSpec from "./config/swagger.js";
import ip from "ip"
const app = express();

// Middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get("/ping", (req, res) => {
   const ipp=ip.address()
    return res.status(200).json({
        success: true,
        message: "Server is running "+ ipp
    });
});

// Swagger API documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);

// 404 handler
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

export default app;
