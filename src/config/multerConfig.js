// import multer from "multer";
// import multerS3 from "multer-s3";

// import { s3 } from "./aws.js";
// import { AWS_BUCKET_NAME } from "./serverConfig.js";

// const uploader = multer({
//     storage: multerS3({
//         s3: s3,
//         bucket: AWS_BUCKET_NAME,
//         acl: "public-read",

//         key: function (req, file, cb) {
//             const uniqueSuffix =
//                 Date.now() + "-" + Math.round(Math.random() * 1e9);

//             cb(
//                 null,
//                 file.fieldname + "-" + uniqueSuffix + "." +
//                 file.mimetype.split("/")[1]
//             );
//         }
//     })
// });

// export default uploader;






import multer from "multer";
import multerS3 from "multer-s3";
import crypto from "crypto";

import { s3 } from "./aws.js";
import { AWS_BUCKET_NAME } from "./serverConfig.js";

const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const uploader = multer({
    storage: multerS3({
        s3,
        bucket: AWS_BUCKET_NAME,

        key: function (req, file, cb) {
            const uniqueSuffix = crypto.randomUUID();

            const extension = {
                "image/jpeg": "jpg",
                "image/png": "png",
                "image/webp": "webp"
            }[file.mimetype];

            cb(
                null,
                `images/${uniqueSuffix}.${extension}`
            );
        }
    }),

    fileFilter: (req, file, cb) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(
                new Error("Only JPEG, PNG, and WEBP images are allowed"),
                false
            );
        }

        cb(null, true);
    },

    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
        files: 1
    }
});

export default uploader;

