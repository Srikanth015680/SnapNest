
import { describe, it, expect } from "vitest";
import request from "supertest";
import mongoose from "mongoose";

import app from "../src/app.js";
import User from "../src/schema/user.js";
import Post from "../src/schema/post.js";
import Comment from "../src/schema/comment.js";

// Create a user and return their access token
const createAuthenticatedUser = async () => {
    const uniqueId = `${Date.now()}${Math.floor(Math.random() * 10000)}`;

    const userData = {
        username: `commentuser${uniqueId}`,
        email: `comment${uniqueId}@example.com`,
        password: "Password@123"
    };

    await request(app)
        .post("/api/users/signup")
        .send(userData);

    const loginResponse = await request(app)
        .post("/api/users/signin")
        .send({
            email: userData.email,
            password: userData.password
        });

    const user = await User.findOne({
        email: userData.email
    });

    return {
        user,
        token: loginResponse.body.data.accessToken
    };
};

// Create a test post
const createTestPost = async (userId) => {
    return await Post.create({
        caption: "This is a test post",
        image: "https://example.com/test-image.jpg",
        user: userId
    });
};

// Create a test comment directly in the database
const createTestComment = async (userId, postId, text = "Test comment") => {
    return await Comment.create({
        text,
        user: userId,
        post: postId
    });
};

describe("Comment API", () => {

    // ==========================================
    // CREATE COMMENT
    // ==========================================

    it("should create a comment successfully", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "This is a valid comment"
            });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Comment created successfully");
        expect(response.body.data.text).toBe("This is a valid comment");
        expect(String(response.body.data.user)).toBe(String(user._id));
        expect(String(response.body.data.post)).toBe(String(post._id));

        const savedComment = await Comment.findById(
            response.body.data._id
        );

        expect(savedComment).not.toBeNull();
    });

    it("should reject comment creation without authentication", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .send({
                text: "This is a comment"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject comment creation with an invalid token", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .set("Authorization", "Bearer invalid-token")
            .send({
                text: "This is a comment"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject comment creation when text is missing", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Comment text is required");
    });

    it("should reject comment creation when text is empty", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: ""
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should reject comment creation when text contains only spaces", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "     "
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Comment text is required");
    });

    it("should reject comment creation when text is not a string", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/comments/${post._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: 12345
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should reject comment creation with an invalid post ID", async () => {
        const { user, token } = await createAuthenticatedUser();

        const response = await request(app)
            .post("/api/comments/invalid-post-id")
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "This is a comment"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // ==========================================
    // GET COMMENTS BY POST
    // ==========================================

    it("should return all comments belonging to a post", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        await createTestComment(user._id, post._id, "First comment");
        await createTestComment(user._id, post._id, "Second comment");

        const response = await request(app)
            .get(`/api/comments/${post._id}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(2);
        expect(response.body.data).toHaveLength(2);
    });

    it("should return an empty array when a post has no comments", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const response = await request(app)
            .get(`/api/comments/${post._id}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(0);
        expect(response.body.data).toEqual([]);
    });

    it("should return comments in newest-first order", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const firstComment = await createTestComment(
            user._id,
            post._id,
            "First comment"
        );

        await new Promise(resolve => setTimeout(resolve, 20));

        const secondComment = await createTestComment(
            user._id,
            post._id,
            "Second comment"
        );

        const response = await request(app)
            .get(`/api/comments/${post._id}`);

        expect(response.status).toBe(200);
        expect(response.body.data[0]._id).toBe(
            String(secondComment._id)
        );
        expect(response.body.data[1]._id).toBe(
            String(firstComment._id)
        );
    });

    it("should return 400 when fetching comments with an invalid post ID", async () => {
        const response = await request(app)
            .get("/api/comments/invalid-post-id");

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should include the comment author's username", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        await createTestComment(user._id, post._id);

        const response = await request(app)
            .get(`/api/comments/${post._id}`);

        expect(response.status).toBe(200);
        expect(response.body.data[0].user.username).toBe(user.username);
    });

    // ==========================================
    // GET COMMENT BY ID
    // ==========================================

    it("should return a comment by its ID", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(
            user._id,
            post._id,
            "Find this comment"
        );

        const response = await request(app)
            .get(`/api/comments/single/${comment._id}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data._id).toBe(String(comment._id));
        expect(response.body.data.text).toBe("Find this comment");
    });

    it("should return 404 when the comment does not exist", async () => {
        const missingCommentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get(`/api/comments/single/${missingCommentId}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Comment not found");
    });

    it("should return 400 when fetching a comment with an invalid ID", async () => {
        const response = await request(app)
            .get("/api/comments/single/invalid-comment-id");

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // ==========================================
    // UPDATE COMMENT
    // ==========================================

    it("should update a comment owned by the authenticated user", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(
            user._id,
            post._id,
            "Original comment"
        );

        const response = await request(app)
            .patch(`/api/comments/${comment._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "Updated comment"
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.text).toBe("Updated comment");

        const updatedComment = await Comment.findById(comment._id);
        expect(updatedComment.text).toBe("Updated comment");
    });

    it("should reject comment update without authentication", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .patch(`/api/comments/${comment._id}`)
            .send({
                text: "Updated comment"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject comment update with an invalid token", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .patch(`/api/comments/${comment._id}`)
            .set("Authorization", "Bearer invalid-token")
            .send({
                text: "Updated comment"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should prevent a user from updating another user's comment", async () => {
        const owner = await createAuthenticatedUser();
        const otherUser = await createAuthenticatedUser();

        const post = await createTestPost(owner.user._id);

        const comment = await createTestComment(
            owner.user._id,
            post._id,
            "Owner comment"
        );

        const response = await request(app)
            .patch(`/api/comments/${comment._id}`)
            .set("Authorization", `Bearer ${otherUser.token}`)
            .send({
                text: "Trying to change another user's comment"
            });

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);

        const unchangedComment = await Comment.findById(comment._id);
        expect(unchangedComment.text).toBe("Owner comment");
    });

    it("should reject comment update when text is missing", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .patch(`/api/comments/${comment._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Comment text is required");
    });

    it("should reject comment update when text is empty", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .patch(`/api/comments/${comment._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "   "
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should return 404 when updating a comment that does not exist", async () => {
        const { user, token } = await createAuthenticatedUser();
        const missingCommentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .patch(`/api/comments/${missingCommentId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "Updated comment"
            });

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
    });

    it("should return 400 when updating with an invalid comment ID", async () => {
        const { token } = await createAuthenticatedUser();

        const response = await request(app)
            .patch("/api/comments/invalid-comment-id")
            .set("Authorization", `Bearer ${token}`)
            .send({
                text: "Updated comment"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // ==========================================
    // DELETE COMMENT
    // ==========================================

    it("should delete a comment owned by the authenticated user", async () => {
        const { user, token } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .delete(`/api/comments/${comment._id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Comment deleted successfully");

        const deletedComment = await Comment.findById(comment._id);
        expect(deletedComment).toBeNull();
    });

    it("should reject comment deletion without authentication", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .delete(`/api/comments/${comment._id}`);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject comment deletion with an invalid token", async () => {
        const { user } = await createAuthenticatedUser();
        const post = await createTestPost(user._id);

        const comment = await createTestComment(user._id, post._id);

        const response = await request(app)
            .delete(`/api/comments/${comment._id}`)
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should prevent a user from deleting another user's comment", async () => {
        const owner = await createAuthenticatedUser();
        const otherUser = await createAuthenticatedUser();

        const post = await createTestPost(owner.user._id);

        const comment = await createTestComment(
            owner.user._id,
            post._id,
            "Owner comment"
        );

        const response = await request(app)
            .delete(`/api/comments/${comment._id}`)
            .set("Authorization", `Bearer ${otherUser.token}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);

        const existingComment = await Comment.findById(comment._id);
        expect(existingComment).not.toBeNull();
    });

    it("should return 404 when deleting a comment that does not exist", async () => {
        const { token } = await createAuthenticatedUser();
        const missingCommentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .delete(`/api/comments/${missingCommentId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
    });

    it("should return 400 when deleting with an invalid comment ID", async () => {
        const { token } = await createAuthenticatedUser();

        const response = await request(app)
            .delete("/api/comments/invalid-comment-id")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });
});
