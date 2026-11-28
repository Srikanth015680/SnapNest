
import PasswordResetToken from "../schema/passwordResetToken.js";

export const createPasswordResetToken = async (tokenData) => {
    return await PasswordResetToken.create(tokenData);
};

export const findPasswordResetToken = async (tokenHash) => {
    return await PasswordResetToken.findOne({ tokenHash });
};

export const markPasswordResetTokenAsUsed = async (
    tokenHash,
    session = null
) => {
    const options = session
        ? { returnDocument: "after", session }
        : { returnDocument: "after" };

    return await PasswordResetToken.findOneAndUpdate(
        {
            tokenHash,
            usedAt: null,
            expiresAt: { $gt: new Date() }
        },
        {
            $set: {
                usedAt: new Date()
            }
        },
        options
    );
};

export const deleteUserPasswordResetTokens = async (
    userId,
    session = null
) => {
    const options = session ? { session } : {};

    return await PasswordResetToken.deleteMany(
        { user: userId },
        options
    );
};
