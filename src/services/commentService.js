import {
    createComment as createCommentRepository,
    findCommentsByPost,
    findCommentById,
    updateComment as updateCommentRepository,
    deleteComment as deleteCommentRepository
} from "../repositories/commentRepo.js";

// Validate comment text
const validateCommentText = (text) => {
    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Comment text is required");
    }

    return text.trim();
};

// Create comment
export const createComment = async (commentData) => {
    const { text, user, post } = commentData;

    const comment = await createCommentRepository({
        text: validateCommentText(text),
        user,
        post
    });

    return comment;
};

// Get all comments for a post
export const getCommentsByPost = async (postId) => {
    return await findCommentsByPost(postId);
};

// Get comment by ID
export const getCommentById = async (commentId) => {
    return await findCommentById(commentId);
};

// Update comment
export const updateComment = async (commentData) => {
    const { commentId, userId, text } = commentData;

    const updatedComment = await updateCommentRepository(
        commentId,
        userId,
        validateCommentText(text)
    );

    return updatedComment;
};

// Delete comment
export const deleteComment = async (commentId, userId) => {
    return await deleteCommentRepository(commentId, userId);
};