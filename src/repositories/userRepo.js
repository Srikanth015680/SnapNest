
import User from "../schema/user.js";

// Create user
export const createUser = async (userData) => {
    return await User.create(userData);
};

// Find user by email
export const findUserByEmail = async (email) => {
    return await User.findOne({ email });
};

// Find user by username
export const findUserByUsername = async (username) => {
    return await User.findOne({ username });
};

// Find user by ID
export const findUserById = async (userId) => {
    return await User.findById(userId);
};

// Find all users
export const findAllUsers = async () => {
    return await User.find();
};

// Update user by ID
export const updateUser = async (
    userId,
    updateData,
    session = null
) => {
    const options = {
        returnDocument: "after",
        runValidators: true,
        ...(session && { session })
    };

    return await User.findByIdAndUpdate(
        userId,
        updateData,
        options
    );
};

// Follow a user
export const followUser = async (userId, targetUserId) => {
    await User.findByIdAndUpdate(
        userId,
        {
            $addToSet: {
                following: targetUserId
            }
        }
    );

    return await User.findByIdAndUpdate(
        targetUserId,
        {
            $addToSet: {
                followers: userId
            }
        },
        {
            returnDocument: "after"
        }
    );
};

// Unfollow a user
export const unfollowUser = async (userId, targetUserId) => {
    await User.findByIdAndUpdate(
        userId,
        {
            $pull: {
                following: targetUserId
            }
        }
    );

    return await User.findByIdAndUpdate(
        targetUserId,
        {
            $pull: {
                followers: userId
            }
        },
        {
            returnDocument: "after"
        }
    );
};

// Delete user by ID
export const deleteUser = async (userId) => {
    return await User.findByIdAndDelete(userId);
};

// Check whether user exists
export const userExists = async (email) => {
    return await User.exists({ email });
};

// Count all users
export const countUsers = async () => {
    return await User.countDocuments();
};
  