
import { Resend } from "resend";
import "dotenv/config";

if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing from .env");
}

if (!process.env.EMAIL_FROM) {
    throw new Error("EMAIL_FROM is missing from .env");
}

export const resend = new Resend(
    process.env.RESEND_API_KEY
);

export const EMAIL_FROM = process.env.EMAIL_FROM;

console.log("Loaded EMAIL_FROM:", EMAIL_FROM);