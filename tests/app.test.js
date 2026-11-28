import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app.js";

describe("Health Check API", () => {
    it("should return 200 when server is running", async () => {
        const response = await request(app).get("/ping");

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Server is running"
        });
    });

    it("should return 404 for an unknown route", async () => {
        const response = await request(app).get("/unknown-route");

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
    });
});