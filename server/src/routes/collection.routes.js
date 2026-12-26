import { Router } from "express";

import {
    createCollection,
    deleteCollection,
    getCollectionItem,
    listCollection,
    updateCollection,
} from "../controllers/collection.controller.js";
import { requireAuth } from "../middlewares/auth-middleware.js";
import { validate } from "../utils/zodValidator.js";
import {
    collectionIdParamsSchema,
    createCollectionSchema,
    listCollectionQuerySchema,
    updateCollectionSchema,
} from "../validators/collection.validator.js";

const router = Router();

// Personal collections are private, so every endpoint needs a signed-in user.
router.use(requireAuth);

const validateId = validate(collectionIdParamsSchema, "params");

router
    .route("/")
    .post(validate(createCollectionSchema), createCollection)
    .get(validate(listCollectionQuerySchema, "query"), listCollection);

router
    .route("/:id")
    .get(validateId, getCollectionItem)
    .patch(validateId, validate(updateCollectionSchema), updateCollection)
    .delete(validateId, deleteCollection);

export default router;
