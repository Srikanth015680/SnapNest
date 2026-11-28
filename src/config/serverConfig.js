
import dotenv from "dotenv";

dotenv.config();

export const DATABASE_URL = process.env.DATABASE_URL;
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME;
export const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

const requiredEnvVariables = {
    DATABASE_URL,
    AWS_BUCKET_NAME,
    JWT_ACCESS_SECRET
};

for (const [key, value] of Object.entries(requiredEnvVariables)) {
    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
}
