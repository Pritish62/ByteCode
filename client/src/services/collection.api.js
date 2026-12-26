import api from "../lib/axios.js";
const COLLECTION_PATH = "/collection";

const collectionItemPath = (id) =>
    `${COLLECTION_PATH}/${encodeURIComponent(id)}`;

// Save a platform or external problem
export const createCollection = async (data) => {
    const response = await api.post(COLLECTION_PATH, data);
    return response.data;
};

// Get user's collection with optional filters
export const listCollection = async (filters = {}) => {
    const response = await api.get(COLLECTION_PATH, {
        params: filters,
    });

    return response.data;
};

// Get a single collection item
export const getCollectionItem = async (id) => {
    const response = await api.get(collectionItemPath(id));
    return response.data;
};


// Update notes or practice status
export const updateCollection = async (id, updateData) => {
    const response = await api.patch(
        collectionItemPath(id),
        updateData,
    );

    return response.data;
};

// Remove an item from personal collection
export const deleteCollection = async (id) => {
    const response = await api.delete(collectionItemPath(id));
    return response.data;
};