import api from "../lib/axios.js";

const PLAYLIST_PATH = "/playlists";

const playlistPath = (id) => `${PLAYLIST_PATH}/${encodeURIComponent(id)}`;

// savedProblemId is the _id of a collection entry, not of a problem.
const playlistItemPath = (id, savedProblemId) =>
    `${playlistPath(id)}/items/${encodeURIComponent(savedProblemId)}`;

// Create a playlist from a name and optional description
export const createPlaylist = async (data) => {
    const response = await api.post(PLAYLIST_PATH, data);
    return response.data;
};

// Get all of the user's playlists
export const listPlaylists = async () => {
    const response = await api.get(PLAYLIST_PATH);
    return response.data;
};

// Get one playlist with its entries
export const getPlaylist = async (id) => {
    const response = await api.get(playlistPath(id));
    return response.data;
};

// Update the name, the description, or both
export const updatePlaylist = async (id, data) => {
    const response = await api.patch(playlistPath(id), data);
    return response.data;
};

// Delete a playlist. Its entries stay in the collection.
export const deletePlaylist = async (id) => {
    const response = await api.delete(playlistPath(id));
    return response.data;
};

// Add a collection entry to a playlist
export const addSavedProblem = async (id, savedProblemId) => {
    const response = await api.post(`${playlistPath(id)}/items`, {
        savedProblemId,
    });
    return response.data;
};

// Remove an entry from a playlist. It stays in the collection.
export const removeSavedProblem = async (id, savedProblemId) => {
    const response = await api.delete(playlistItemPath(id, savedProblemId));
    return response.data;
};
