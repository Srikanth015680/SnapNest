
import Post from "../schema/post.js";

// Create a post
export const createPost = async (postData) => {
    return await Post.create(postData);
};

// Get all posts with pagination
export const findAllPosts = async (skip = 0, limit = 10) => {
    return await Post.find()
        .populate("user", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
};

// Get post by ID
export const findPostById = async (postId) => {
    return await Post.findById(postId)
        .populate("user", "username email");
};

// Get all posts of a particular user with pagination
export const findPostsByUser = async (userId, skip = 0, limit = 10) => {
    return await Post.find({ user: userId })
        .populate("user", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
};

// Update post only if it belongs to the user
export const updatePost = async (postId, userId, updateData) => {
    return await Post.findOneAndUpdate(
        { _id: postId, user: userId },
        { $set: updateData },
        {
            returnDocument: "after",
            runValidators: true
        }
    );
};

// Delete post only if it belongs to the user
export const deletePost = async (postId, userId) => {
    return await Post.findOneAndDelete({
        _id: postId,
        user: userId
    });
};

// Count all posts
export const countPosts = async () => {
    return await Post.countDocuments();
};

// Count posts belonging to a particular user
export const countUserPosts = async (userId) => {
    return await Post.countDocuments({ user: userId });
};

// Like a post
export const addLikeToPost = async (postId, userId) => {
    return await Post.findByIdAndUpdate(
        postId,
        {
            $addToSet: { likes: userId }
        },
        {
            returnDocument: "after"
        }
    );
};

// Unlike a post
export const removeLikeFromPost = async (postId, userId) => {
    return await Post.findByIdAndUpdate(
        postId,
        {
            $pull: { likes: userId }
        },
        {
            returnDocument: "after"
        }
    );
};

// Delete all posts belonging to a user
export const deletePostsByUser = async (userId) => {
    return await Post.deleteMany({ user: userId });
};
