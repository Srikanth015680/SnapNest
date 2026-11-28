
import {
    createPost as createPostRepository,
    findAllPosts,
    findPostById,
    findPostsByUser,
    countPosts,
    countUserPosts,
    addLikeToPost,
    removeLikeFromPost,
    updatePost as updatePostRepository,
    deletePost as deletePostRepository
} from "../repositories/postRepo.js";

// Create post
export const createPost = async (createPostObject) => {
    const { caption, image, user } = createPostObject;

    if (!image) {
        throw new Error("Post image is required");
    }

    const post = await createPostRepository({
        caption,
        image: image.location,
        user
    });

    return post;
};

// Calculate pagination details
const getPaginationDetails = (page, limit, totalPosts) => {
    const totalPages = Math.ceil(totalPosts / limit);

    return {
        currentPage: page,
        limit,
        totalPosts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
    };
};

// Get all posts with pagination
export const getAllPosts = async (page = 1, limit = 10) => {
    const currentPage = Math.max(Number.parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(
        Math.max(Number.parseInt(limit, 10) || 10, 1),
        100
    );

    const skip = (currentPage - 1) * pageSize;

    const [posts, totalPosts] = await Promise.all([
        findAllPosts(skip, pageSize),
        countPosts()
    ]);

    return {
        posts,
        pagination: getPaginationDetails(
            currentPage,
            pageSize,
            totalPosts
        )
    };
};

// Get post by ID
export const getPostById = async (postId) => {
    return await findPostById(postId);
};

// Get posts of a particular user with pagination
export const getUserPosts = async (userId, page = 1, limit = 10) => {
    const currentPage = Math.max(Number.parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(
        Math.max(Number.parseInt(limit, 10) || 10, 1),
        100
    );

    const skip = (currentPage - 1) * pageSize;

    const [posts, totalPosts] = await Promise.all([
        findPostsByUser(userId, skip, pageSize),
        countUserPosts(userId)
    ]);

    return {
        posts,
        pagination: getPaginationDetails(
            currentPage,
            pageSize,
            totalPosts
        )
    };
};

// Like a post
export const likePost = async (postId, userId) => {
    return await addLikeToPost(postId, userId);
};

// Unlike a post
export const unlikePost = async (postId, userId) => {
    return await removeLikeFromPost(postId, userId);
};

// Update post
export const updatePost = async (updatePostObject) => {
    const { postId, userId, caption, image } = updatePostObject;

    const updateData = {};

    if (caption !== undefined) {
        updateData.caption = caption;
    }

    if (image) {
        updateData.image = image.location;
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("No update data provided");
    }

    const updatedPost = await updatePostRepository(
        postId,
        userId,
        updateData
    );

    return updatedPost;
};

// Delete post
export const deletePost = async (postId, userId) => {
    return await deletePostRepository(postId, userId);
};
