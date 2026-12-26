import * as collectionService from "../services/collection.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createCollection = asyncHandler(async (req, res) => {
    const collectionItem = await collectionService.createCollection(
        req.body,
        req.user?.id,
    );

    return res.status(201).json({
        success: true,
        data: { collectionItem },
    });
});

export const listCollection = asyncHandler(async (req, res) => {
    const collection = await collectionService.listCollection(
        req.query,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: {
            count: collection.length,
            collection,
        },
    });
});

export const getCollectionItem = asyncHandler(async (req, res) => {
    const collectionItem = await collectionService.getCollectionItem(
        req.params.id,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { collectionItem },
    });
});

export const updateCollection = asyncHandler(async (req, res) => {
    const collectionItem = await collectionService.updateCollection(
        req.params.id,
        req.body,
        req.user?.id,
    );

    return res.status(200).json({
        success: true,
        data: { collectionItem },
    });
});

export const deleteCollection = asyncHandler(async (req, res) => {
    await collectionService.deleteCollection(req.params.id, req.user?.id);

    return res.status(200).json({
        success: true,
        message: "Collection item deleted successfully",
    });
});
