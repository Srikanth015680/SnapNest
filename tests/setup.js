
import "dotenv/config";

import mongoose from "mongoose";
import { beforeAll, afterEach, afterAll } from "vitest";

import connectDB from "../src/config/db.js";

beforeAll(async () => {
    if (!process.env.TEST_DATABASE_URL) {
        throw new Error("TEST_DATABASE_URL is missing from .env");
    }

    await connectDB(process.env.TEST_DATABASE_URL);
});

afterEach(async () => {
    // Clear test data after every test
    const collections = mongoose.connection.collections;

    for (const collection of Object.values(collections)) {
        await collection.deleteMany({});
    }
});

afterAll(async () => {
    await mongoose.disconnect();
});
