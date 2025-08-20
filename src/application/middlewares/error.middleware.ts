import { Request, Response, NextFunction } from 'express';
import { BaseError, InternalServerError} from '../../utils/Errors';
import { errorResponse } from '../../utils/ErrorResponse';
import { ErrorCodes } from '../../config/error.codes';
import { ErrorMessages } from '../../config/error.messages';
import { ErrorTypes } from '../../config/error.types';

/**
 * Custom error handler to standardize error objects returned to
 * the client
 *
 * @param err Error caught by Express.js
 * @param req Request object provided by Express
 * @param res Response object provided by Express
 * @param next NextFunction function provided by Express
 */
function handleError(
  err: TypeError | BaseError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  let baseError = err;
  if (!(err instanceof BaseError)) {
    baseError = new InternalServerError(ErrorCodes.E5, ErrorMessages.E5, true,ErrorTypes.SYSTEM);
  }

  // console.log(err);

  // we are not using the next function to prvent from triggering
  // the default error-handler. However, make sure you are sending a
  // response to client to prevent memory leaks in case you decide to
  // NOT use, like in this example, the NextFunction .i.e., next(new Error())
  res.status((baseError as BaseError).httpCode).json(errorResponse(baseError as BaseError));
};

export default handleError;