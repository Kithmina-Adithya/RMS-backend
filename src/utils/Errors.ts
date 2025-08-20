import { ErrorHttpStatusCode } from "../config/error.http.status.codes";

export class BaseError extends Error {
    httpCode: number;
    isOperational: boolean;
    code: string;
    type: string;

    constructor(
        code: string,
        httpCode: number,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);

        this.code = code;
        this.httpCode = httpCode;
        this.isOperational = isOperational;
        this.type = type;

        Error.captureStackTrace(this);
    }
}

export class InternalServerError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
            message,
            isOperational,
            type
        );
    }
}

export class NotFoundError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.NOT_FOUND,
            message,
            isOperational,
            type
        );
    }
}

export class BadRequestError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.BAD_REQUEST,
            message,
            isOperational,
            type
        );
    }
}

export class UnauthorizedError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.UNAUTHORIZED,
            message,
            isOperational,
            type
        );
    }
}

export class ForbiddenError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.FORBIDDEN,
            message,
            isOperational,
            type
        );
    }
}

export class PreconditionFailedError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.PRECONDITION_FAILED,
            message,
            isOperational,
            type
        );
    }
}

export class ServiceUnavailableError extends BaseError {
    constructor(
        code: string,
        message: string,
        isOperational: boolean,
        type: string
    ) {
        super(
            code,
            ErrorHttpStatusCode.SERVICE_UNAVAILABLE,
            message,
            isOperational,
            type
        );
    }
}
