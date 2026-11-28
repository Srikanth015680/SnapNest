
import Comment from "../schema/comment.js";

// Create a comment
export const createComment = async (commentData) => {
    return await Comment.create(commentData);
};

// Get all comments for a post
export const findCommentsByPost = async (postId) => {
    return await Comment.find({ post: postId })
        .populate("user", "username")
        .sort({ createdAt: -1 });
};

// Get comment by ID
export const findCommentById = async (commentId) => {
    return await Comment.findById(commentId)
        .populate("user", "username");
};

// Update a comment only if it belongs to the user
export const updateComment = async (commentId, userId, text) => {
    return await Comment.findOneAndUpdate(
        {
            _id: commentId,
            user: userId
        },
        {
            $set: { text }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    ).populate("user", "username");
};

// Delete a comment only if it belongs to the user
export const deleteComment = async (commentId, userId) => {
    return await Comment.findOneAndDelete({
        _id: commentId,
        user: userId
    });
};

// Count comments for a post
export const countCommentsByPost = async (postId) => {
    return await Comment.countDocuments({
        post: postId
    });
};

// Delete all comments belonging to a post
export const deleteCommentsByPost = async (postId) => {
    return await Comment.deleteMany({
        post: postId
    });
};

// Delete all comments belonging to a user
export const deleteCommentsByUser = async (userId) => {
    return await Comment.deleteMany({
        user: userId
    });
};
