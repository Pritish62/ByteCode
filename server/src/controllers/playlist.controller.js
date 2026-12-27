import * as playlistService from "../services/playlist.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createPlaylist = asyncHandler(async (req, res) => {
    const playlist = await playlistService.createPlaylist(
        req.body,
        req.user?.id,
    );

    return res.status(201).json({
        success: true,
        data: { playlist },
    });
});

export const listPlaylists = asyncHandler(async (req, res) => {
    const playlists = await playlistService.listPlaylists(req.user?.id);

    return res.status(200).json({
        success: true,
        data: {
            count: playlists.length,
            playlists,
        },
    });
});

export const getPlaylist = asyncHandler(async (req, res) => {
    const playlist = await playlistService.getPlaylist(
        req.params.id,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { playlist },
    });
});

export const updatePlaylist = asyncHandler(async (req, res) => {
    const playlist = await playlistService.updatePlaylist(
        req.params.id,
        req.body,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { playlist },
    });
});

export const deletePlaylist = asyncHandler(async (req, res) => {
    await playlistService.deletePlaylist(req.params.id, req.user?.id);

    return res.status(200).json({
        success: true,
        message: "Playlist deleted successfully",
    });
});

export const addSavedProblem = asyncHandler(async (req, res) => {
    const playlist = await playlistService.addSavedProblem(
        req.params.id,
        req.body.savedProblemId,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { playlist },
    });
});

export const removeSavedProblem = asyncHandler(async (req, res) => {
    const playlist = await playlistService.removeSavedProblem(
        req.params.id,
        req.params.itemId,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { playlist },
    });
});
