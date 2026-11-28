
import { describe, it, expect, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
    save: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateMany: vi.fn()
}));

vi.mock("../src/schema/refreshToken.js", () => {
    class MockRefreshToken {
        constructor(data) {
            this.data = data;
        }

        save(...args) {
            return mocks.save(...args);
        }
    }

    MockRefreshToken.findOne = mocks.findOne;
    MockRefreshToken.findOneAndUpdate = mocks.findOneAndUpdate;
    MockRefreshToken.updateMany = mocks.updateMany;

    return {
        default: MockRefreshToken
    };
});

import {
    createRefreshToken,
    findRefreshToken,
    revokeRefreshToken,
    revokeAllUserRefreshTokens,
    replaceRefreshToken
} from "../src/repositories/refreshTokenRepo.js";

describe("Refresh Token Repository", () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    // CREATE REFRESH TOKEN

    it("should create a refresh token successfully", async () => {
        const tokenData = {
            user: "user123",
            tokenHash: "hashed_token_123"
        };

        const savedToken = {
            ...tokenData,
            _id: "token123"
        };

        mocks.save.mockResolvedValue(savedToken);

        const result = await createRefreshToken(tokenData);

        expect(result).toEqual(savedToken);
        expect(mocks.save).toHaveBeenCalledWith({});
    });

    it("should create a refresh token using a MongoDB session", async () => {
        const tokenData = {
            user: "user123",
            tokenHash: "hashed_token_123"
        };

        const session = {
            id: "mock-session"
        };

        mocks.save.mockResolvedValue({
            ...tokenData,
            _id: "token123"
        });

        await createRefreshToken(tokenData, session);

        expect(mocks.save).toHaveBeenCalledWith({
            session
        });
    });

    it("should propagate errors when refresh token creation fails", async () => {
        mocks.save.mockRejectedValue(
            new Error("Database save failed")
        );

        await expect(
            createRefreshToken({
                user: "user123",
                tokenHash: "hashed_token_123"
            })
        ).rejects.toThrow("Database save failed");
    });

    // FIND REFRESH TOKEN

    it("should find a refresh token by its hash", async () => {
        const token = {
            _id: "token123",
            tokenHash: "hashed_token_123"
        };

        mocks.findOne.mockResolvedValue(token);

        const result = await findRefreshToken("hashed_token_123");

        expect(mocks.findOne).toHaveBeenCalledWith({
            tokenHash: "hashed_token_123"
        });

        expect(result).toEqual(token);
    });

    it("should return null when refresh token does not exist", async () => {
        mocks.findOne.mockResolvedValue(null);

        const result = await findRefreshToken("unknown_hash");

        expect(result).toBeNull();
    });

    it("should use a MongoDB session when finding a refresh token", async () => {
        const session = {
            id: "mock-session"
        };

        const token = {
            tokenHash: "hashed_token_123"
        };

        const query = {
            session: vi.fn().mockResolvedValue(token)
        };

        mocks.findOne.mockReturnValue(query);

        const result = await findRefreshToken(
            "hashed_token_123",
            session
        );

        expect(mocks.findOne).toHaveBeenCalledWith({
            tokenHash: "hashed_token_123"
        });

        expect(query.session).toHaveBeenCalledWith(session);
        expect(result).toEqual(token);
    });

    // REVOKE ONE REFRESH TOKEN

    it("should revoke an active refresh token", async () => {
        const revokedToken = {
            tokenHash: "hashed_token_123",
            revokedAt: new Date()
        };

        mocks.findOneAndUpdate.mockResolvedValue(revokedToken);

        const result = await revokeRefreshToken("hashed_token_123");

        expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
            {
                tokenHash: "hashed_token_123",
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: expect.any(Date)
                }
            },
            {
                returnDocument: "after"
            }
        );

        expect(result).toEqual(revokedToken);
    });

    it("should return null when refresh token is already revoked or missing", async () => {
        mocks.findOneAndUpdate.mockResolvedValue(null);

        const result = await revokeRefreshToken("old_hash");

        expect(result).toBeNull();
    });

    it("should revoke a refresh token using a MongoDB session", async () => {
        const session = {
            id: "mock-session"
        };

        mocks.findOneAndUpdate.mockResolvedValue({
            tokenHash: "hashed_token_123"
        });

        await revokeRefreshToken("hashed_token_123", session);

        expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
            {
                tokenHash: "hashed_token_123",
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: expect.any(Date)
                }
            },
            {
                returnDocument: "after",
                session
            }
        );
    });

    // REVOKE ALL USER REFRESH TOKENS

    it("should revoke all active refresh tokens belonging to a user", async () => {
        const userId = "user123";

        const updateResult = {
            acknowledged: true,
            modifiedCount: 3
        };

        mocks.updateMany.mockResolvedValue(updateResult);

        const result = await revokeAllUserRefreshTokens(userId);

        expect(mocks.updateMany).toHaveBeenCalledWith(
            {
                user: userId,
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: expect.any(Date)
                }
            },
            {}
        );

        expect(result).toEqual(updateResult);
    });

    it("should revoke all user refresh tokens using a MongoDB session", async () => {
        const userId = "user123";

        const session = {
            id: "mock-session"
        };

        mocks.updateMany.mockResolvedValue({
            acknowledged: true,
            modifiedCount: 2
        });

        await revokeAllUserRefreshTokens(userId, session);

        expect(mocks.updateMany).toHaveBeenCalledWith(
            {
                user: userId,
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: expect.any(Date)
                }
            },
            {
                session
            }
        );
    });

    // REPLACE REFRESH TOKEN

    it("should revoke the old token and link it to the new token", async () => {
        const oldTokenHash = "old_hash";
        const newTokenHash = "new_hash";

        const replacedToken = {
            tokenHash: oldTokenHash,
            revokedAt: new Date(),
            replacedByTokenHash: newTokenHash
        };

        mocks.findOneAndUpdate.mockResolvedValue(replacedToken);

        const result = await replaceRefreshToken(
            oldTokenHash,
            newTokenHash
        );

        expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
            {
                tokenHash: oldTokenHash,
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: expect.any(Date),
                    replacedByTokenHash: newTokenHash
                }
            },
            {
                returnDocument: "after"
            }
        );

        expect(result).toEqual(replacedToken);
    });

    it("should return null when the old token is already revoked or missing", async () => {
        mocks.findOneAndUpdate.mockResolvedValue(null);

        const result = await replaceRefreshToken(
            "old_hash",
            "new_hash"
        );

        expect(result).toBeNull();
    });

    it("should replace a refresh token using a MongoDB session", async () => {
        const session = {
            id: "mock-session"
        };

        mocks.findOneAndUpdate.mockResolvedValue({
            tokenHash: "old_hash"
        });

        await replaceRefreshToken(
            "old_hash",
            "new_hash",
            session
        );

        expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
            {
                tokenHash: "old_hash",
                revokedAt: null
            },
            {
                $set: {
                    revokedAt: expect.any(Date),
                    replacedByTokenHash: "new_hash"
                }
            },
            {
                returnDocument: "after",
                session
            }
        );
    });
});
