"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationMiddleware = exports.validateParams = exports.validateBody = void 0;
const error_codes_1 = require("../../config/error.codes");
const error_http_status_codes_1 = require("../../config/error.http.status.codes");
const error_messages_1 = require("../../config/error.messages");
const error_types_1 = require("../../config/error.types");
const Errors_1 = require("../../utils/Errors");
const validateBody = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
        throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E1, error_messages_1.ErrorMessages.E1, true, error_types_1.ErrorTypes.BUSINESS);
    }
    else {
        next();
    }
};
exports.validateBody = validateBody;
const validateParams = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
        throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E2, error_messages_1.ErrorMessages.E2, true, error_types_1.ErrorTypes.BUSINESS);
        // res.status(status.UNPROCESSABLE_ENTITY).send({
        //     code: status.UNPROCESSABLE_ENTITY,
        //     message: error.details[0].message,
        //     data:null
        // })
    }
    else {
        next();
    }
};
exports.validateParams = validateParams;
// Add this function for validating request body
const validationMiddleware = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(error_http_status_codes_1.ErrorHttpStatusCode.UNAUTHORIZED).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};
exports.validationMiddleware = validationMiddleware;
