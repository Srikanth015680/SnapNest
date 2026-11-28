// import express from "express";

// import {
//     createComment,
//     getCommentsByPost,
//     getCommentById,
//     updateComment,
//     deleteComment
// } from "../controller/commentController.js";

// import authMiddleware from "../middleware/authMiddleware.js";

// const router = express.Router();

// // Create comment (protected)
// router.post("/:postId", authMiddleware, createComment);

// // Get all comments for a post (public)
// router.get("/:postId", getCommentsByPost);

// // Get comment by ID (public)
// router.get("/single/:commentId", getCommentById);

// // Update comment (protected)
// router.patch("/:commentId", authMiddleware, updateComment);

// // Delete comment (protected)
// router.delete("/:commentId", authMiddleware, deleteComment);

// export default router;


















import express from "express";

import {
    createComment,
    getCommentsByPost,
    getCommentById,
    updateComment,
    deleteComment
} from "../controller/commentController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Comment creation and management
 *
 * components:
 *   schemas:
 *     Comment:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 674abc123456789012345678
 *         text:
 *           type: string
 *           example: This is a great post!
 *         user:
 *           type: string
 *           example: 674abc123456789012345678
 *         post:
 *           type: string
 *           example: 674abc123456789012345678
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CommentRequest:
 *       type: object
 *       required:
 *         - text
 *       properties:
 *         text:
 *           type: string
 *           minLength: 1
 *           example: This is a great post!
 *
 *     CommentResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Comment created successfully
 *         data:
 *           $ref: '#/components/schemas/Comment'
 */

// Create comment (protected)
/**
 * @swagger
 * /api/comments/{postId}:
 *   post:
 *     summary: Create a comment on a post
 *     tags: [Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the post to comment on
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentRequest'
 *     responses:
 *       201:
 *         description: Comment created successfully
 *       400:
 *         description: Invalid post ID or comment text
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Internal server error
 */
router.post("/:postId", authMiddleware, createComment);

// Get all comments for a post (public)
/**
 * @swagger
 * /api/comments/{postId}:
 *   get:
 *     summary: Get all comments for a post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the post
 *     responses:
 *       200:
 *         description: Comments fetched successfully
 *       400:
 *         description: Invalid post ID
 *       500:
 *         description: Internal server error
 */
router.get("/:postId", getCommentsByPost);

// Get comment by ID (public)
/**
 * @swagger
 * /api/comments/single/{commentId}:
 *   get:
 *     summary: Get a comment by ID
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB comment ID
 *     responses:
 *       200:
 *         description: Comment fetched successfully
 *       400:
 *         description: Invalid comment ID
 *       404:
 *         description: Comment not found
 *       500:
 *         description: Internal server error
 */
router.get("/single/:commentId", getCommentById);

// Update comment (protected)
/**
 * @swagger
 * /api/comments/{commentId}:
 *   patch:
 *     summary: Update a comment
 *     tags: [Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB comment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentRequest'
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       400:
 *         description: Invalid comment ID or comment text
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Comment not found or user is not the owner
 *       500:
 *         description: Internal server error
 */
router.patch("/:commentId", authMiddleware, updateComment);

// Delete comment (protected)
/**
 * @swagger
 * /api/comments/{commentId}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Comments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB comment ID
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       400:
 *         description: Invalid comment ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Comment not found or user is not the owner
 *       500:
 *         description: Internal server error
 */
router.delete("/:commentId", authMiddleware, deleteComment);

export default router;












