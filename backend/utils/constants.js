const CONSTANTS = {
    CODE: {
        SUCCESS: 0,
        ERROR: 500,
        NOT_FOUND: 404,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        VALIDATION_ERROR: 400,
        INVALID_CREDENTIALS: 400,
        ALREADY_EXISTS: 409
    },
    MESSAGE: {
        SUCCESS: "Success.",
        ERROR: "Internal server error.",
        NOT_FOUND: "Request not found.",
        UNAUTHORIZED: "You are not authorized to access this service.",
        VALIDATION_ERROR: "There was a validation error with your request.",
        FORBIDDEN: "You do not have permission to perform this action.",
        INVALID_CREDENTIALS: "Invalid credentials.",
        ALREADY_EXISTS: "Record already exist."
    }
}

module.exports = CONSTANTS