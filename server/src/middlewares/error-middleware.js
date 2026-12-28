export const errorHandler = (error, _req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const statusCode =
        Number.isInteger(error.statusCode) && error.statusCode >= 400
            ? error.statusCode
            : 500;
    const isServerError = statusCode >= 500;

    if (isServerError) {
        console.error(error);
    }

    return res.status(statusCode).json({
        success: false,
        // `expose` marks a 5xx message that was written to be shown to users.
        message:
            isServerError && !error.expose
                ? "Internal server error"
                : error.message,
        ...(error.code && { code: error.code }),
    });
};
