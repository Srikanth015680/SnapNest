
import {
    createPost as createPostService,
    getAllPosts as getAllPostsService,
    getPostById as getPostByIdService,
    getUserPosts as getUserPostsService,
    likePost as likePostService,
    unlikePost as unlikePostService,
    updatePost as updatePostService,
    deletePost as deletePostService
} from "../services/postService.js";

// Create post
export const createPost = async (req, res) => {
    try {
        const post = await createPostService({
            caption: req.body.caption,
            image: req.file,
            user: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Post created successfully",
            data: post
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all posts with pagination
export const getAllPosts = async (req, res) => {
    try {
        const result = await getAllPostsService(
            req.query.page,
            req.query.limit
        );

        return res.status(200).json({
            success: true,
            message: "Posts fetched successfully",
            data: result.posts,
            pagination: result.pagination
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get post by ID
export const getPostById = async (req, res) => {
    try {
        const post = await getPostByIdService(req.params.postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: post
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get posts of logged-in user with pagination
export const getUserPosts = async (req, res) => {
    try {
        const result = await getUserPostsService(
            req.user._id,
            req.query.page,
            req.query.limit
        );

        return res.status(200).json({
            success: true,
            data: result.posts,
            pagination: result.pagination
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Like a post
export const likePost = async (req, res) => {
    try {
        const post = await likePostService(
            req.params.postId,
            req.user._id
        );

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const likes = post.likes || [];

        return res.status(200).json({
            success: true,
            message: "Post liked successfully",
            data: {
                postId: post._id,
                likesCount: likes.length,
                isLiked: likes.some(
                    (userId) => userId.toString() === req.user._id.toString()
                )
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Unlike a post
export const unlikePost = async (req, res) => {
    try {
        const post = await unlikePostService(
            req.params.postId,
            req.user._id
        );

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const likes = post.likes || [];

        return res.status(200).json({
            success: true,
            message: "Post unliked successfully",
            data: {
                postId: post._id,
                likesCount: likes.length,
                isLiked: likes.some(
                    (userId) => userId.toString() === req.user._id.toString()
                )
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update post
export const updatePost = async (req, res) => {
    try {
        const post = await updatePostService({
            postId: req.params.postId,
            userId: req.user._id,
            caption: req.body.caption,
            image: req.file
        });

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found or you are not the owner"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: post
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Delete post
export const deletePost = async (req, res) => {
    try {
        const post = await deletePostService(
            req.params.postId,
            req.user._id
        );

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found or you are not the owner"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Post deleted successfully",
            data: post
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
