import {
    createComment as createCommentService,
    getCommentsByPost as getCommentsByPostService,
    getCommentById as getCommentByIdService,
    updateComment as updateCommentService,
    deleteComment as deleteCommentService
} from "../services/commentService.js";

// Handle database validation and invalid ID errors
const handleError = (res, error) => {
    console.error("Comment error:", error.message);

    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.message === "Comment text is required") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

// Create comment
export const createComment = async (req, res) => {
    try {
        const comment = await createCommentService({
            text: req.body.text,
            user: req.user._id,
            post: req.params.postId
        });

        return res.status(201).json({
            success: true,
            message: "Comment created successfully",
            data: comment
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// Get all comments for a post
export const getCommentsByPost = async (req, res) => {
    try {
        const comments = await getCommentsByPostService(
            req.params.postId
        );

        return res.status(200).json({
            success: true,
            message: "Comments fetched successfully",
            count: comments.length,
            data: comments
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// Get comment by ID
export const getCommentById = async (req, res) => {
    try {
        const comment = await getCommentByIdService(
            req.params.commentId
        );

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Comment fetched successfully",
            data: comment
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// Update comment
export const updateComment = async (req, res) => {
    try {
        const comment = await updateCommentService({
            commentId: req.params.commentId,
            userId: req.user._id,
            text: req.body.text
        });

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or you are not the owner"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            data: comment
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// Delete comment
export const deleteComment = async (req, res) => {
    try {
        const comment = await deleteCommentService(
            req.params.commentId,
            req.user._id
        );

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found or you are not the owner"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {
        return handleError(res, error);
    }
};