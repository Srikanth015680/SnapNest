
import RefreshToken from "../schema/refreshToken.js";

export const createRefreshToken = async (tokenData, session = null) => {
    const refreshToken = new RefreshToken(tokenData);

    return await refreshToken.save(
        session ? { session } : {}
    );
};

export const findRefreshToken = async (tokenHash, session = null) => {
    let query = RefreshToken.findOne({ tokenHash });

    if (session) {
        query = query.session(session);
    }

    return await query;
};

export const revokeRefreshToken = async (tokenHash, session = null) => {
    const options = session
        ? { returnDocument: "after", session }
        : { returnDocument: "after" };

    return await RefreshToken.findOneAndUpdate(
        {
            tokenHash,
            revokedAt: null
        },
        {
            $set: {
                revokedAt: new Date()
            }
        },
        options
    );
};

export const revokeAllUserRefreshTokens = async (userId, session = null) => {
    const options = session ? { session } : {};

    return await RefreshToken.updateMany(
        {
            user: userId,
            revokedAt: null
        },
        {
            $set: {
                revokedAt: new Date()
            }
        },
        options
    );
};

export const replaceRefreshToken = async (
    oldTokenHash,
    newTokenHash,
    session = null
) => {
    const options = session
        ? { returnDocument: "after", session }
        : { returnDocument: "after" };

    return await RefreshToken.findOneAndUpdate(
        {
            tokenHash: oldTokenHash,
            revokedAt: null
        },
        {
            $set: {
                revokedAt: new Date(),
                replacedByTokenHash: newTokenHash
            }
        },
        options
    );
};
