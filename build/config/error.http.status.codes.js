"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorHttpStatusCode = void 0;
var ErrorHttpStatusCode;
(function (ErrorHttpStatusCode) {
    ErrorHttpStatusCode[ErrorHttpStatusCode["BAD_REQUEST"] = 400] = "BAD_REQUEST";
    ErrorHttpStatusCode[ErrorHttpStatusCode["UNAUTHORIZED"] = 401] = "UNAUTHORIZED";
    ErrorHttpStatusCode[ErrorHttpStatusCode["FORBIDDEN"] = 403] = "FORBIDDEN";
    ErrorHttpStatusCode[ErrorHttpStatusCode["NOT_FOUND"] = 404] = "NOT_FOUND";
    ErrorHttpStatusCode[ErrorHttpStatusCode["PRECONDITION_FAILED"] = 412] = "PRECONDITION_FAILED";
    ErrorHttpStatusCode[ErrorHttpStatusCode["INTERNAL_SERVER_ERROR"] = 500] = "INTERNAL_SERVER_ERROR";
    ErrorHttpStatusCode[ErrorHttpStatusCode["SERVICE_UNAVAILABLE"] = 503] = "SERVICE_UNAVAILABLE";
    ErrorHttpStatusCode[ErrorHttpStatusCode["DUPLICATE"] = 409] = "DUPLICATE";
})(ErrorHttpStatusCode || (exports.ErrorHttpStatusCode = ErrorHttpStatusCode = {}));
