
import { describe, it, expect, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    multerOptions: null,
    storageOptions: null
}));

vi.mock("multer", () => ({
    default: vi.fn((options) => {
        mocks.multerOptions = options;

        return {
            single: vi.fn()
        };
    })
}));

vi.mock("multer-s3", () => ({
    default: vi.fn((options) => {
        mocks.storageOptions = options;

        return {
            type: "mock-s3-storage"
        };
    })
}));

vi.mock("../src/config/aws.js", () => ({
    s3: { mock: true }
}));

vi.mock("../src/config/serverConfig.js", () => ({
    AWS_BUCKET_NAME: "test-imagegram-bucket"
}));

import uploader from "../src/config/multerConfig.js";

describe("Multer Configuration", () => {

    // MULTER CONFIGURATION

    it("should configure multer successfully", () => {
        expect(uploader).toBeDefined();
        expect(uploader.single).toBeDefined();
        expect(mocks.multerOptions).toBeDefined();
    });

    it("should configure multer-s3 as storage", () => {
        expect(mocks.multerOptions.storage).toEqual({
            type: "mock-s3-storage"
        });
    });

    it("should use the correct S3 bucket", () => {
        expect(mocks.storageOptions.bucket).toBe(
            "test-imagegram-bucket"
        );
    });

    it("should configure the S3 client", () => {
        expect(mocks.storageOptions.s3).toEqual({
            mock: true
        });
    });

    // FILE SIZE AND FILE COUNT LIMITS
    

    it("should set the maximum file size to 5 MB", () => {
        expect(mocks.multerOptions.limits.fileSize).toBe(
            5 * 1024 * 1024
        );
    });

    it("should allow only one file per request", () => {
        expect(mocks.multerOptions.limits.files).toBe(1);
    });

    // FILE TYPE VALIDATION

    it("should accept JPEG images", () => {
        const callback = vi.fn();

        mocks.multerOptions.fileFilter(
            {},
            { mimetype: "image/jpeg" },
            callback
        );

        expect(callback).toHaveBeenCalledWith(null, true);
    });

    it("should accept PNG images", () => {
        const callback = vi.fn();

        mocks.multerOptions.fileFilter(
            {},
            { mimetype: "image/png" },
            callback
        );

        expect(callback).toHaveBeenCalledWith(null, true);
    });

    it("should accept WEBP images", () => {
        const callback = vi.fn();

        mocks.multerOptions.fileFilter(
            {},
            { mimetype: "image/webp" },
            callback
        );

        expect(callback).toHaveBeenCalledWith(null, true);
    });

    it.each([
        "image/gif",
        "image/svg+xml",
        "application/pdf",
        "text/plain",
        "application/octet-stream"
    ])("should reject unsupported MIME type: %s", (mimetype) => {
        const callback = vi.fn();

        mocks.multerOptions.fileFilter(
            {},
            { mimetype },
            callback
        );

        expect(callback).toHaveBeenCalledWith(
            expect.objectContaining({
                message: "Only JPEG, PNG, and WEBP images are allowed"
            }),
            false
        );
    });

    // S3 FILE KEY GENERATION

    it("should generate a unique JPG filename for JPEG images", () => {
        const callback = vi.fn();

        mocks.storageOptions.key(
            {},
            {
                fieldname: "image",
                mimetype: "image/jpeg"
            },
            callback
        );

        expect(callback).toHaveBeenCalledWith(
            null,
            expect.stringMatching(/^images\/[0-9a-f-]{36}\.jpg$/i)
        );
    });

    it("should generate a unique PNG filename for PNG images", () => {
        const callback = vi.fn();

        mocks.storageOptions.key(
            {},
            {
                fieldname: "image",
                mimetype: "image/png"
            },
            callback
        );

        expect(callback).toHaveBeenCalledWith(
            null,
            expect.stringMatching(/^images\/[0-9a-f-]{36}\.png$/i)
        );
    });

    it("should generate a unique WEBP filename for WEBP images", () => {
        const callback = vi.fn();

        mocks.storageOptions.key(
            {},
            {
                fieldname: "image",
                mimetype: "image/webp"
            },
            callback
        );

        expect(callback).toHaveBeenCalledWith(
            null,
            expect.stringMatching(/^images\/[0-9a-f-]{36}\.webp$/i)
        );
    });

    it("should generate different filenames for separate uploads", () => {
        const firstCallback = vi.fn();
        const secondCallback = vi.fn();

        const file = {
            fieldname: "image",
            mimetype: "image/jpeg"
        };

        mocks.storageOptions.key({}, file, firstCallback);
        mocks.storageOptions.key({}, file, secondCallback);

        const firstFilename = firstCallback.mock.calls[0][1];
        const secondFilename = secondCallback.mock.calls[0][1];

        expect(firstFilename).not.toBe(secondFilename);
    });
});
