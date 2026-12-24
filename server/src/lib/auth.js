import "dotenv/config";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "../config/prisma.js";

const requiredEnvironmentVariables = [
    "BETTER_AUTH_URL",
    "BETTER_AUTH_SECRET",
    "CLIENT_ID",
    "CLIENT_SECRET",
    "CLIENT_URL",
];

for (const variable of requiredEnvironmentVariables) {
    if (!process.env[variable]) {
        throw new Error(`${variable} is not set`);
    }
}

export const auth = betterAuth({
    appName: "ByteCode",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [process.env.CLIENT_URL],
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    emailAndPassword: {
        enabled: false,
    },
    socialProviders: {
        google: {
            clientId: process.env.CLIENT_ID,
            clientSecret: process.env.CLIENT_SECRET,
        },
    },
    advanced: {
        database: {
            generateId: "uuid",
            joins: true,
        },
    },
});
