"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Errors_1 = require("../../utils/Errors");
const ErrorResponse_1 = require("../../utils/ErrorResponse");
const error_codes_1 = require("../../config/error.codes");
const error_messages_1 = require("../../config/error.messages");
const error_types_1 = require("../../config/error.types");
/**
 * Custom error handler to standardize error objects returned to
 * the client
 *
 * @param err Error caught by Express.js
 * @param req Request object provided by Express
 * @param res Response object provided by Express
 * @param next NextFunction function provided by Express
 */
function handleError(err, req, res, next) {
    let baseError = err;
    if (!(err instanceof Errors_1.BaseError)) {
        baseError = new Errors_1.InternalServerError(error_codes_1.ErrorCodes.E5, error_messages_1.ErrorMessages.E5, true, error_types_1.ErrorTypes.SYSTEM);
    }
    // console.log(err);
    // we are not using the next function to prvent from triggering
    // the default error-handler. However, make sure you are sending a
    // response to client to prevent memory leaks in case you decide to
    // NOT use, like in this example, the NextFunction .i.e., next(new Error())
    res.status(baseError.httpCode).json((0, ErrorResponse_1.errorResponse)(baseError));
}
;
exports.default = handleError;
