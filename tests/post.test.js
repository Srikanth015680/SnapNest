
import {
    describe,
    it,
    expect,
    vi
} from "vitest";

import request from "supertest";

import app from "../src/app.js";
import User from "../src/schema/user.js";
import Post from "../src/schema/post.js";

// Mock AWS image upload middleware.
// This prevents tests from uploading actual files to S3.
vi.mock("../src/config/multerConfig.js", () => ({
    default: {
        single: () => (req, res, next) => {
            if (req.body?.mockImage) {
                req.file = {
                    location: "https://example.com/test-image.jpg"
                };
            }

            next();
        }
    }
}));

describe("Post API", () => {

    // Helper: Register a user and return an access token.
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

        return {
            user: await User.findOne({ email }),
            accessToken: signinResponse.body.data.accessToken
        };
    };

    // Helper: Create a post directly in the database.
    const createTestPost = async (userId, caption = "My test post") => {
        return await Post.create({
            caption,
            image: "https://example.com/test-image.jpg",
            user: userId
        });
    };

    // Test 1: Reject post creation without authentication.
    it("should reject post creation without an access token", async () => {
        const response = await request(app)
            .post("/api/posts")
            .send({
                caption: "My new post",
                mockImage: true
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 2: Successfully create a post.
    it("should create a post with a valid access token", async () => {
        const { user, accessToken } = await createAuthenticatedUser(
            "postuser",
            "postuser@example.com"
        );

        const response = await request(app)
            .post("/api/posts")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                caption: "My first test post",
                mockImage: true
            });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Post created successfully");

        expect(response.body.data.caption).toBe("My first test post");
        expect(response.body.data.image).toBe(
            "https://example.com/test-image.jpg"
        );

        expect(String(response.body.data.user)).toBe(String(user._id));

        const savedPost = await Post.findOne({
            caption: "My first test post"
        });

        expect(savedPost).not.toBeNull();
        expect(String(savedPost.user)).toBe(String(user._id));
    });

    // Test 3: Reject post creation without an image.
    it("should reject post creation when the image is missing", async () => {
        const { accessToken } = await createAuthenticatedUser(
            "noimageuser",
            "noimage@example.com"
        );

        const response = await request(app)
            .post("/api/posts")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                caption: "Post without image"
            });

        expect(response.status).toBe(500);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Post image is required");
    });

    // Test 4: Get all posts.
    it("should return all posts", async () => {
        const { user } = await createAuthenticatedUser(
            "allpostuser",
            "allposts@example.com"
        );

        await createTestPost(user._id, "First post");
        await createTestPost(user._id, "Second post");

        const response = await request(app)
            .get("/api/posts");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Posts fetched successfully");

        expect(response.body.data).toHaveLength(2);
    });

    // Test 5: Get a post by ID.
    it("should return a post by its ID", async () => {
        const { user } = await createAuthenticatedUser(
            "singlepostuser",
            "singlepost@example.com"
        );

        const post = await createTestPost(
            user._id,
            "Find this post"
        );

        const response = await request(app)
            .get(`/api/posts/${post._id}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.caption).toBe("Find this post");
    });

    // Test 6: Return 404 when post does not exist.
    it("should return 404 when the post does not exist", async () => {
        const fakePostId = "507f1f77bcf86cd799439011";

        const response = await request(app)
            .get(`/api/posts/${fakePostId}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Post not found");
    });

    // Test 7: Get posts belonging to the logged-in user.
    it("should return posts belonging to the authenticated user", async () => {
        const { user, accessToken } = await createAuthenticatedUser(
            "mypostuser",
            "myposts@example.com"
        );

        await createTestPost(user._id, "My first post");
        await createTestPost(user._id, "My second post");

        const response = await request(app)
            .get("/api/posts/my-posts")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(2);
    });

    // Test 8: Reject my-posts without authentication.
    it("should reject fetching personal posts without authentication", async () => {
        const response = await request(app)
            .get("/api/posts/my-posts");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 9: Successfully update a post.
    it("should update a post owned by the authenticated user", async () => {
        const { user, accessToken } = await createAuthenticatedUser(
            "updatepostuser",
            "updatepost@example.com"
        );

        const post = await createTestPost(
            user._id,
            "Original caption"
        );

        const response = await request(app)
            .patch(`/api/posts/${post._id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                caption: "Updated caption"
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Post updated successfully");
        expect(response.body.data.caption).toBe("Updated caption");

        const updatedPost = await Post.findById(post._id);

        expect(updatedPost.caption).toBe("Updated caption");
    });

    // Test 10: Update the post image.
    it("should update the post image", async () => {
        const { user, accessToken } = await createAuthenticatedUser(
            "imageupdateuser",
            "imageupdate@example.com"
        );

        const post = await createTestPost(
            user._id,
            "Image update post"
        );

        const response = await request(app)
            .patch(`/api/posts/${post._id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                mockImage: true
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.data.image).toBe(
            "https://example.com/test-image.jpg"
        );
    });

    // Test 11: Reject update without authentication.
    it("should reject post update without an access token", async () => {
        const response = await request(app)
            .patch("/api/posts/507f1f77bcf86cd799439011")
            .send({
                caption: "Updated caption"
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 12: Reject update when the user is not the owner.
    it("should prevent a user from updating another user's post", async () => {
        const { user: owner } = await createAuthenticatedUser(
            "postowner",
            "owner@example.com"
        );

        const { accessToken: otherUserToken } = await createAuthenticatedUser(
            "otheruser",
            "otheruser@example.com"
        );

        const post = await createTestPost(
            owner._id,
            "Owner's original post"
        );

        const response = await request(app)
            .patch(`/api/posts/${post._id}`)
            .set("Authorization", `Bearer ${otherUserToken}`)
            .send({
                caption: "Trying to change someone else's post"
            });

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);

        const savedPost = await Post.findById(post._id);

        expect(savedPost.caption).toBe("Owner's original post");
    });

    // Test 13: Reject update without update data.
    it("should reject post update when no update data is provided", async () => {
        const { user, accessToken } = await createAuthenticatedUser(
            "emptyupdateuser",
            "emptyupdate@example.com"
        );

        const post = await createTestPost(user._id);

        const response = await request(app)
            .patch(`/api/posts/${post._id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("No update data provided");
    });

    // Test 14: Successfully delete a post.
    it("should delete a post owned by the authenticated user", async () => {
        const { user, accessToken } = await createAuthenticatedUser(
            "deletepostuser",
            "deletepost@example.com"
        );

        const post = await createTestPost(
            user._id,
            "Post to delete"
        );

        const response = await request(app)
            .delete(`/api/posts/${post._id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Post deleted successfully");

        const deletedPost = await Post.findById(post._id);

        expect(deletedPost).toBeNull();
    });

    // Test 15: Reject delete without authentication.
    it("should reject post deletion without an access token", async () => {
        const response = await request(app)
            .delete("/api/posts/507f1f77bcf86cd799439011");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 16: Prevent deletion by a non-owner.
    it("should prevent a user from deleting another user's post", async () => {
        const { user: owner } = await createAuthenticatedUser(
            "deleteowner",
            "deleteowner@example.com"
        );

        const { accessToken: otherUserToken } = await createAuthenticatedUser(
            "deleteother",
            "deleteother@example.com"
        );

        const post = await createTestPost(
            owner._id,
            "Post that must not be deleted"
        );

        const response = await request(app)
            .delete(`/api/posts/${post._id}`)
            .set("Authorization", `Bearer ${otherUserToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);

        const savedPost = await Post.findById(post._id);

        expect(savedPost).not.toBeNull();
    });

    // Test 17: Return 404 when deleting a non-existent post.
    it("should return 404 when deleting a post that does not exist", async () => {
        const { accessToken } = await createAuthenticatedUser(
            "missingdeleteuser",
            "missingdelete@example.com"
        );

        const response = await request(app)
            .delete("/api/posts/507f1f77bcf86cd799439011")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
    });

    // Test 18: Successfully like a post.
    it("should allow an authenticated user to like a post", async () => {
        const { user: owner } = await createAuthenticatedUser(
            "likeowner",
            "likeowner@example.com"
        );

        const { user: liker, accessToken } = await createAuthenticatedUser(
            "likeruser",
            "liker@example.com"
        );

        const post = await createTestPost(owner._id);

        const response = await request(app)
            .post(`/api/posts/${post._id}/like`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Post liked successfully");

        expect(response.body.data.postId).toBe(String(post._id));
        expect(response.body.data.likesCount).toBe(1);
        expect(response.body.data.isLiked).toBe(true);

        const savedPost = await Post.findById(post._id);

        expect(savedPost.likes).toHaveLength(1);
        expect(String(savedPost.likes[0])).toBe(String(liker._id));
    });

    // Test 19: Prevent duplicate likes.
    it("should not add duplicate likes from the same user", async () => {
        const { user: owner } = await createAuthenticatedUser(
            "duplicateowner",
            "duplicateowner@example.com"
        );

        const { accessToken } = await createAuthenticatedUser(
            "duplicateliker",
            "duplicateliker@example.com"
        );

        const post = await createTestPost(owner._id);

        await request(app)
            .post(`/api/posts/${post._id}/like`)
            .set("Authorization", `Bearer ${accessToken}`);

        const response = await request(app)
            .post(`/api/posts/${post._id}/like`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.data.likesCount).toBe(1);
        expect(response.body.data.isLiked).toBe(true);

        const savedPost = await Post.findById(post._id);

        expect(savedPost.likes).toHaveLength(1);
    });

    // Test 20: Successfully unlike a post.
    it("should allow an authenticated user to unlike a post", async () => {
        const { user: owner } = await createAuthenticatedUser(
            "unlikeowner",
            "unlikeowner@example.com"
        );

        const { user: liker, accessToken } = await createAuthenticatedUser(
            "unlikeruser",
            "unliker@example.com"
        );

        const post = await createTestPost(owner._id);

        await Post.findByIdAndUpdate(post._id, {
            $addToSet: { likes: liker._id }
        });

        const response = await request(app)
            .delete(`/api/posts/${post._id}/like`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Post unliked successfully");

        expect(response.body.data.likesCount).toBe(0);
        expect(response.body.data.isLiked).toBe(false);

        const savedPost = await Post.findById(post._id);

        expect(savedPost.likes).toHaveLength(0);
    });

    // Test 21: Unlike a post that the user has not liked.
    it("should successfully unlike a post that is not already liked", async () => {
        const { user: owner } = await createAuthenticatedUser(
            "notlikedowner",
            "notlikedowner@example.com"
        );

        const { accessToken } = await createAuthenticatedUser(
            "notlikeduser",
            "notlikeduser@example.com"
        );

        const post = await createTestPost(owner._id);

        const response = await request(app)
            .delete(`/api/posts/${post._id}/like`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.likesCount).toBe(0);
        expect(response.body.data.isLiked).toBe(false);
    });

    // Test 22: Reject liking a post without authentication.
    it("should reject liking a post without an access token", async () => {
        const { user } = await createAuthenticatedUser(
            "unauthlikeowner",
            "unauthlikeowner@example.com"
        );

        const post = await createTestPost(user._id);

        const response = await request(app)
            .post(`/api/posts/${post._id}/like`);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    // Test 23: Return 404 when liking a non-existent post.
    it("should return 404 when liking a post that does not exist", async () => {
        const { accessToken } = await createAuthenticatedUser(
            "missinglikeuser",
            "missinglike@example.com"
        );

        const response = await request(app)
            .post("/api/posts/507f1f77bcf86cd799439011/like")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Post not found");
    });
});
