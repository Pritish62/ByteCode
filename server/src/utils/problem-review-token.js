import "dotenv/config";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// A review token links an AI review to the problem that is saved later. The
// review issues one for the exact content it checked. Saving then verifies that
// the same user submits the same content before the token expires.
//
// Format: prt1.<payload>.<signature>. The payload is base64url JSON
// { sub, hash, status, iat, exp } and the signature is an HMAC-SHA256 of
// "prt1.<payload>". The payload is signed, not encrypted: anyone holding the
// token can read it, but nobody without the secret can change it.

const SECRET = process.env.PROBLEM_REVIEW_TOKEN_SECRET;

if (!SECRET) {
    throw new Error("PROBLEM_REVIEW_TOKEN_SECRET is not set");
}

if (SECRET.length < 32) {
    throw new Error("PROBLEM_REVIEW_TOKEN_SECRET must be at least 32 characters");
}

// Part of every token and of the signed text, so a token in another format, or
// one signed for another purpose, can't pass as this one.
const TOKEN_PREFIX = "prt1";

const DEFAULT_LIFETIME_SECONDS = 60 * 60;

// Real tokens are about 250 characters. Anything far longer is rejected before
// any work is done on it.
const MAX_TOKEN_LENGTH = 1024;

const createServiceError = (message, statusCode, code) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
};

const invalidToken = () =>
    createServiceError(
        "The review token is invalid. Review the problem again.",
        400,
        "REVIEW_TOKEN_INVALID",
    );

const expiredToken = () =>
    createServiceError(
        "The review has expired. Review the problem again.",
        400,
        "REVIEW_TOKEN_EXPIRED",
    );

const otherUser = () =>
    createServiceError(
        "This review belongs to another user.",
        403,
        "REVIEW_TOKEN_USER_MISMATCH",
    );

const contentChanged = () =>
    createServiceError(
        "The problem changed after it was reviewed. Review it again.",
        409,
        "REVIEW_TOKEN_CONTENT_MISMATCH",
    );

const text = (value) => String(value ?? "").trim();

const textList = (value) => (Array.isArray(value) ? value.map(text) : []);

// The reviewed fields only, in a fixed order. A missing list means an empty one
// and a missing explanation a blank one, as both describe the same problem.
// Settings such as isPublic aren't reviewed, so they are left out.
const toReviewedContent = (problem) => ({
    title: text(problem.title),
    description: text(problem.description),
    difficulty: text(problem.difficulty),
    tags: textList(problem.tags),
    topics: textList(problem.topics),
    constraints: textList(problem.constraints),
    sampleTestCases: (Array.isArray(problem.sampleTestCases)
        ? problem.sampleTestCases
        : []
    ).map((testCase) => ({
        input: text(testCase.input),
        expectedOutput: text(testCase.expectedOutput),
        explanation: text(testCase.explanation),
    })),
});

// The same hash for the same problem content, however its keys are ordered and
// whatever else the object holds. Pass data that passed the problem validators.
// The order of lists counts: examples are referred to by their position.
export const hashProblemContent = (problem) =>
    createHash("sha256")
        .update(JSON.stringify(toReviewedContent(problem)))
        .digest("base64url");

const sign = (payload) =>
    createHmac("sha256", SECRET)
        .update(`${TOKEN_PREFIX}.${payload}`)
        .digest("base64url");

const nowInSeconds = () => Math.floor(Date.now() / 1000);

// Issues a token for a finished review: `status` is the review's status, such
// as "passed", so the code that checks the token can also check the result.
export const createProblemReviewToken = ({
    userId,
    problem,
    status,
    expiresInSeconds = DEFAULT_LIFETIME_SECONDS,
}) => {
    if (!userId) throw new TypeError("userId is required");
    if (!problem) throw new TypeError("problem is required");
    if (typeof status !== "string" || !status) {
        throw new TypeError("status is required");
    }
    if (!Number.isInteger(expiresInSeconds) || expiresInSeconds <= 0) {
        throw new TypeError("expiresInSeconds must be a positive whole number");
    }

    const issuedAt = nowInSeconds();
    const payload = Buffer.from(
        JSON.stringify({
            sub: String(userId),
            hash: hashProblemContent(problem),
            status,
            iat: issuedAt,
            exp: issuedAt + expiresInSeconds,
        }),
    ).toString("base64url");

    return `${TOKEN_PREFIX}.${payload}.${sign(payload)}`;
};

const isTokenPayload = (payload) =>
    payload !== null &&
    typeof payload === "object" &&
    typeof payload.sub === "string" &&
    payload.sub !== "" &&
    typeof payload.hash === "string" &&
    typeof payload.status === "string" &&
    Number.isInteger(payload.iat) &&
    Number.isInteger(payload.exp);

// The payload of a token with a valid signature. Nothing in the token is read
// before its signature has been checked.
const readSignedPayload = (token) => {
    if (typeof token !== "string" || token.length > MAX_TOKEN_LENGTH) {
        throw invalidToken();
    }

    const parts = token.split(".");
    if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) throw invalidToken();

    const [, payload, signature] = parts;
    const expected = Buffer.from(sign(payload));
    const received = Buffer.from(signature);

    // timingSafeEqual needs equal lengths. The length of a signature is no
    // secret, but its content is compared in constant time.
    if (
        received.length !== expected.length ||
        !timingSafeEqual(received, expected)
    ) {
        throw invalidToken();
    }

    let decoded;
    try {
        decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    } catch {
        throw invalidToken();
    }

    if (!isTokenPayload(decoded)) throw invalidToken();
    return decoded;
};

// Checks, in this order, the signature, the expiry, the user and the content.
// Throws a service error with a status and code for the error handler, or
// returns what the token says. The caller decides whether the status is good
// enough, for example that only "passed" may be published.
export const verifyProblemReviewToken = (token, { userId, problem }) => {
    const payload = readSignedPayload(token);

    if (nowInSeconds() >= payload.exp) throw expiredToken();
    if (!userId || payload.sub !== String(userId)) throw otherUser();
    if (!problem || payload.hash !== hashProblemContent(problem)) {
        throw contentChanged();
    }

    return {
        userId: payload.sub,
        status: payload.status,
        contentHash: payload.hash,
        issuedAt: new Date(payload.iat * 1000),
        expiresAt: new Date(payload.exp * 1000),
    };
};
