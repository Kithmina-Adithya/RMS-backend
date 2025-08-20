"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Errors_1 = require("../../utils/Errors");
const error_http_status_codes_1 = require("../../config/error.http.status.codes");
const ErrorResponse_1 = require("../../utils/ErrorResponse");
const error_codes_1 = require("../../config/error.codes");
const error_types_1 = require("../../config/error.types");
const error_messages_1 = require("../../config/error.messages");
/**
 * Custom error handler to standardize error objects returned to
 * the client
 *
 * @param err Error caught by Express.js
 * @param req Request object provided by Express
 * @param res Response object provided by Express
 * @param next NextFunction function provided by Express
 */
function handleNotFoundError(req, res, next) {
    // we are not using the next function to prvent from triggering
    // the default error-handler. However, make sure you are sending a
    // response to client to prevent memory leaks in case you decide to
    // NOT use, like in this example, the NextFunction .i.e., next(new Error())
    res.status((error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND)).json((0, ErrorResponse_1.errorResponse)(new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E3, error_messages_1.ErrorMessages.E3, true, error_types_1.ErrorTypes.SYSTEM)));
}
;
exports.default = handleNotFoundError;
