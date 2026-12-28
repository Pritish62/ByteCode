import api from "../lib/axios.js";

const AI_PATH = "/ai";

// The server can need about 2 minutes (two 60-second attempts at OpenAI), so
// these requests get more time than the default 15-second timeout.
const AI_REQUEST_OPTIONS = { timeout: 150_000 };

// Generate a structured problem draft
export const generateProblem = async (data) => {
    const response = await api.post(
        `${AI_PATH}/generate-problem`,
        data,
        AI_REQUEST_OPTIONS
    );

    return response.data;
};

// Review a complete problem draft
export const reviewProblem = async (problemData) => {
    const response = await api.post(
        `${AI_PATH}/review-problem`,
        problemData,
        AI_REQUEST_OPTIONS
    );

    return response.data;
};