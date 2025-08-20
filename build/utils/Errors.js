"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceUnavailableError = exports.PreconditionFailedError = exports.ForbiddenError = exports.UnauthorizedError = exports.BadRequestError = exports.NotFoundError = exports.InternalServerError = exports.BaseError = void 0;
const error_http_status_codes_1 = require("../config/error.http.status.codes");
class BaseError extends Error {
    constructor(code, httpCode, message, isOperational, type) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);
        this.code = code;
        this.httpCode = httpCode;
        this.isOperational = isOperational;
        this.type = type;
        Error.captureStackTrace(this);
    }
}
exports.BaseError = BaseError;
class InternalServerError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.INTERNAL_SERVER_ERROR, message, isOperational, type);
    }
}
exports.InternalServerError = InternalServerError;
class NotFoundError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.NOT_FOUND, message, isOperational, type);
    }
}
exports.NotFoundError = NotFoundError;
class BadRequestError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.BAD_REQUEST, message, isOperational, type);
    }
}
exports.BadRequestError = BadRequestError;
class UnauthorizedError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.UNAUTHORIZED, message, isOperational, type);
    }
}
exports.UnauthorizedError = UnauthorizedError;
class ForbiddenError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.FORBIDDEN, message, isOperational, type);
    }
}
exports.ForbiddenError = ForbiddenError;
class PreconditionFailedError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.PRECONDITION_FAILED, message, isOperational, type);
    }
}
exports.PreconditionFailedError = PreconditionFailedError;
class ServiceUnavailableError extends BaseError {
    constructor(code, message, isOperational, type) {
        super(code, error_http_status_codes_1.ErrorHttpStatusCode.SERVICE_UNAVAILABLE, message, isOperational, type);
    }
}
exports.ServiceUnavailableError = ServiceUnavailableError;
