
// import express from "express";

// import {
//     createPost,
//     getAllPosts,
//     getPostById,
//     getUserPosts,
//     updatePost,
//     deletePost
// } from "../controller/postContoller.js";

// import uploader from "../config/multerConfig.js";
// import authMiddleware from "../middleware/authMiddleware.js";

// const router = express.Router();

// // Get all posts (public)
// router.get("/", getAllPosts);

// // Get user's posts (protected)
// router.get("/my-posts", authMiddleware, getUserPosts);

// // Get post by ID (public)
// router.get("/:postId", getPostById);

// // Create post (protected)
// router.post(
//     "/",
//     authMiddleware,
//     uploader.single("image"),
//     createPost
// );

// // Update post (protected)
// router.patch(
//     "/:postId",
//     authMiddleware,
//     uploader.single("image"),
//     updatePost
// );

// // Delete post (protected)
// router.delete("/:postId", authMiddleware, deletePost);

// export default router;























import express from "express";

import {
    createPost,
    getAllPosts,
    getPostById,
    getUserPosts,
    likePost,
    unlikePost,
    updatePost,
    deletePost
} from "../controller/postContoller.js";

import uploader from "../config/multerConfig.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Posts
 *   description: Post creation and management
 *
 * components:
 *   schemas:
 *     Post:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         caption:
 *           type: string
 *           example: My first SnapNest post
 *         image:
 *           type: string
 *           example: https://example.com/images/photo.jpg
 *         user:
 *           type: string
 *         likes:
 *           type: array
 *           items:
 *             type: string
 *           example: []
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     PostRequest:
 *       type: object
 *       required:
 *         - caption
 *         - image
 *       properties:
 *         caption:
 *           type: string
 *           example: My first SnapNest post
 *         image:
 *           type: string
 *           format: binary
 *           description: Upload a JPEG, PNG, or WEBP image (maximum 5 MB).
 *
 *     Pagination:
 *       type: object
 *       properties:
 *         currentPage:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 *         totalPosts:
 *           type: integer
 *           example: 25
 *         totalPages:
 *           type: integer
 *           example: 3
 *         hasNextPage:
 *           type: boolean
 *           example: true
 *         hasPreviousPage:
 *           type: boolean
 *           example: false
 *
 *     LikeResponse:
 *       type: object
 *       properties:
 *         postId:
 *           type: string
 *         likesCount:
 *           type: integer
 *           example: 5
 *         isLiked:
 *           type: boolean
 *           example: true
 */

// Get all posts with pagination (public)
/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: Get all posts with pagination
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *         description: Number of posts per page
 *     responses:
 *       200:
 *         description: Posts fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Post'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Server error
 */
router.get("/", getAllPosts);

// Get user's posts with pagination (protected)
/**
 * @swagger
 * /api/posts/my-posts:
 *   get:
 *     summary: Get authenticated user's posts with pagination
 *     tags: [Posts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *     responses:
 *       200:
 *         description: User posts fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Post'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Server error
 */
router.get("/my-posts", authMiddleware, getUserPosts);

// Like a post (protected)
/**
 * @swagger
 * /api/posts/{postId}/like:
 *   post:
 *     summary: Like a post
 *     tags: [Posts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB post ID
 *     responses:
 *       200:
 *         description: Post liked successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/LikeResponse'
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Post not found
 */
router.post("/:postId/like", authMiddleware, likePost);

// Unlike a post (protected)
/**
 * @swagger
 * /api/posts/{postId}/like:
 *   delete:
 *     summary: Unlike a post
 *     tags: [Posts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB post ID
 *     responses:
 *       200:
 *         description: Post unliked successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Post not found
 */
router.delete("/:postId/like", authMiddleware, unlikePost);

// Get post by ID (public)
/**
 * @swagger
 * /api/posts/{postId}:
 *   get:
 *     summary: Get a post by ID
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB post ID
 *     responses:
 *       200:
 *         description: Post retrieved successfully
 *       404:
 *         description: Post not found
 *       500:
 *         description: Server error
 */
router.get("/:postId", getPostById);

// Create post (protected)
/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/PostRequest'
 *     responses:
 *       201:
 *         description: Post created successfully
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Post creation failed
 */
router.post(
    "/",
    authMiddleware,
    uploader.single("image"),
    createPost
);

// Update post (protected)
/**
 * @swagger
 * /api/posts/{postId}:
 *   patch:
 *     summary: Update an existing post
 *     tags: [Posts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB post ID
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               caption:
 *                 type: string
 *                 example: Updated post caption
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Optional JPEG, PNG, or WEBP image (maximum 5 MB).
 *     responses:
 *       200:
 *         description: Post updated successfully
 *       400:
 *         description: Invalid update data
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Post not found or user is not the owner
 */
router.patch(
    "/:postId",
    authMiddleware,
    uploader.single("image"),
    updatePost
);

// Delete post (protected)
/**
 * @swagger
 * /api/posts/{postId}:
 *   delete:
 *     summary: Delete a post
 *     tags: [Posts]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB post ID
 *     responses:
 *       200:
 *         description: Post deleted successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Post not found or user is not the owner
 *       500:
 *         description: Server error
 */
router.delete("/:postId", authMiddleware, deletePost);

export default router;
