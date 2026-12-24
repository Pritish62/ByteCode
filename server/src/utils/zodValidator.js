import asyncHandler from "./asyncHandler.js";

const formatIssues = (issues) =>
    issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
        code: issue.code,
    }));

export const validate = (schema, source = "body") =>
    asyncHandler(async (req, res, next) => {
        const result = await schema.safeParseAsync(req[source]);

        if (!result.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: formatIssues(result.error.issues),
            });
        }

        req.validated = {
            ...req.validated,
            [source]: result.data,
        };

        if (source === "body") {
            req.body = result.data;
        }

        return next();
    });
