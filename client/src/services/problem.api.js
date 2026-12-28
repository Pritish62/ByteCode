import api from "../lib/axios.js";

const problemPath = "/problems";

const problemByIdPath = (id) =>
    `${problemPath}/${encodeURIComponent(id)}`;

// The approval token of a passed AI review. The server reads it from this
// header and never from the problem data.
const REVIEW_TOKEN_HEADER = "X-Problem-Review-Token";

export const createProblem = async (problemData, reviewToken) => {
    const response = await api.post(problemPath, problemData, {
        headers: reviewToken ? { [REVIEW_TOKEN_HEADER]: reviewToken } : {},
    });
    return response.data;
};

export const listProblems = async (filters = {}) => {
    const response = await api.get(problemPath, {
        params: filters,
    });
    return response.data;
};

export const getProblem = async (id) => {
    const response = await api.get(problemByIdPath(id));
    return response.data;
};

export const updateProblem = async (id, updateData) => {
    const response = await api.patch(
        problemByIdPath(id),
        updateData,
    );
    return response.data;
};

export const deleteProblem = async (id) => {
    const response = await api.delete(problemByIdPath(id));
    return response.data;
};