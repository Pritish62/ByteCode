import Problem from "../models/problem.js";

// Create a new problem
export const create = async (problemData) => {
    return await Problem.create(problemData);
};

// Fetch all problems with optional filters
export const findAll = async (filter = {}) => {
    return await Problem.find(filter);
};

// Find problem by MongoDB ID
export const findById = async (id) => {
    return await Problem.findById(id);
};

// Find problem by slug
export const findBySlug = async (slug) => {
    return await Problem.findOne({ slug });
};

// Update problem by ID
export const updateById = async (id, updateData) => {
    return await Problem.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
    });
};

// Delete problem by ID
export const deleteById = async (id) => {
    return await Problem.findByIdAndDelete(id);
};

// Check whether slug already exists
export const existsBySlug = async (slug) => {
    return await Problem.exists({ slug });
};
