
import mongoose from "mongoose";
import { DATABASE_URL } from "./serverConfig.js";

const connectDB = async () => {
    try {
        await mongoose.connect(DATABASE_URL);

        console.log("Connected to MongoDB successfully");

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

export default connectDB;
