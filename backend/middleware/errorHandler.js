
// ==================================
// InkSpace — Global Error Middleware
// ==================================

const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found."
    });
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    console.error(err.message);

    const requestedStatus = err.status || err.statusCode;

    const statusCode =
        Number.isInteger(requestedStatus) &&
        requestedStatus >= 400 &&
        requestedStatus <= 599
            ? requestedStatus
            : 500;

    res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Internal server error."
            : "Invalid request."
    });
};

module.exports = {
    notFound,
    errorHandler
};
