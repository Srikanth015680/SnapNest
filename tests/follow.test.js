
import {
    describe,
    it,
    expect
} from "vitest";

import request from "supertest";

import app from "../src/app.js";
import User from "../src/schema/user.js";

describe("Follow and Unfollow API", () => {

    // Create a user and return their access token and database record.
    const createAuthenticatedUser = async (username, email) => {
        const userData = {
            username,
            email,
            password: "StrongPass123!"
        };

        await request(app)
            .post("/api/users/signup")
            .send(userData);

        const signinResponse = await request(app)
            .post("/api/users/signin")
            .send({
                email,
                password: userData.password
            });

        const user = await User.findOne({ email });

        return {
            user,
            accessToken: signinResponse.body.data.accessToken
        };
    };

    // Test 1: Successfully follow another user.
    it("should follow another user successfully", async () => {
        const userA = await createAuthenticatedUser(
            "followusera",
            "followa@example.com"
        );

        const userB = await createAuthenticatedUser(
            "followuserb",
            "followb@example.com"
        );

        const response = await request(app)
            .post(`/api/users/${userB.user._id}/follow`)
            .set("Authorization", `Bearer ${userA.accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(
            "User followed successfully"
        );

        expect(response.body.data.isFollowing).toBe(true);
        expect(response.body.data.followersCount).toBe(1);

        const updatedUserA = await User.findById(userA.user._id);
        const updatedUserB = await User.findById(userB.user._id);

        expect(
            updatedUserA.following.map(id => id.toString())
        ).toContain(userB.user._id.toString());

        expect(
            updatedUserB.followers.map(id => id.toString())
        ).toContain(userA.user._id.toString());
    });

    // Test 2: Prevent duplicate follows.
    it("should not create duplicate followers when following twice", async () => {
        const userA = await createAuthenticatedUser(
            "duplicatefollowa",
            "duplicatefollowa@example.com"
        );

        const userB = await createAuthenticatedUser(
            "duplicatefollowb",
            "duplicatefollowb@example.com"
        );

        await request(app)
            .post(`/api/users/${userB.user._id}/follow`)
            .set("Authorization", `Bearer ${userA.accessToken}`);

        const response = await request(app)
            .post(`/api/users/${userB.user._id}/follow`)
            .set("Authorization", `Bearer ${userA.accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.data.followersCount).toBe(1);

        const updatedUserA = await User.findById(userA.user._id);
        const updatedUserB = await User.findById(userB.user._id);

        expect(updatedUserA.following).toHaveLength(1);
        expect(updatedUserB.followers).toHaveLength(1);
    });

    // Test 3: Successfully unfollow a user.
    it("should unfollow a user successfully", async () => {
        const userA = await createAuthenticatedUser(
            "unfollowusera",
            "unfollowa@example.com"
        );

        const userB = await createAuthenticatedUser(
            "unfollowuserb",
            "unfollowb@example.com"
        );

        await request(app)
            .post(`/api/users/${userB.user._id}/follow`)
            .set("Authorization", `Bearer ${userA.accessToken}`);

        const response = await request(app)
            .delete(`/api/users/${userB.user._id}/follow`)
            .set("Authorization", `Bearer ${userA.accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(
            "User unfollowed successfully"
        );

        expect(response.body.data.isFollowing).toBe(false);
        expect(response.body.data.followersCount).toBe(0);

        const updatedUserA = await User.findById(userA.user._id);
        const updatedUserB = await User.findById(userB.user._id);

        expect(updatedUserA.following).toHaveLength(0);
        expect(updatedUserB.followers).toHaveLength(0);
    });

    // Test 4: Prevent following yourself.
    it("should reject a user trying to follow themselves", async () => {
        const user = await createAuthenticatedUser(
            "selffollowuser",
            "selffollow@example.com"
        );

        const response = await request(app)
            .post(`/api/users/${user.user._id}/follow`)
            .set("Authorization", `Bearer ${user.accessToken}`);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "You cannot follow yourself"
        );
    });

    // Test 5: Reject following a nonexistent user.
    it("should reject following a user who does not exist", async () => {
        const user = await createAuthenticatedUser(
            "missingfollowuser",
            "missingfollow@example.com"
        );

        const nonexistentUserId = "507f1f77bcf86cd799439011";

        const response = await request(app)
            .post(`/api/users/${nonexistentUserId}/follow`)
            .set("Authorization", `Bearer ${user.accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("User not found");
    });

    // Test 6: Reject follow requests without authentication.
    it("should reject follow requests without an access token", async () => {
        const userB = await createAuthenticatedUser(
            "unauthorizedfollow",
            "unauthorizedfollow@example.com"
        );

        const response = await request(app)
            .post(`/api/users/${userB.user._id}/follow`);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);

        const unchangedUser = await User.findById(userB.user._id);

        expect(unchangedUser.followers).toHaveLength(0);
    });
});
