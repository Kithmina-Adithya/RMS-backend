import { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../../utils/Errors';
import { ErrorHttpStatusCode } from '../../config/error.http.status.codes';
import { errorResponse } from '../../utils/ErrorResponse';
import { ErrorCodes } from '../../config/error.codes';
import { ErrorTypes } from '../../config/error.types';
import { ErrorMessages } from '../../config/error.messages';

/**
 * Custom error handler to standardize error objects returned to
 * the client
 *
 * @param err Error caught by Express.js
 * @param req Request object provided by Express
 * @param res Response object provided by Express
 * @param next NextFunction function provided by Express
 */
function handleNotFoundError(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // we are not using the next function to prvent from triggering
  // the default error-handler. However, make sure you are sending a
  // response to client to prevent memory leaks in case you decide to
  // NOT use, like in this example, the NextFunction .i.e., next(new Error())
  res.status((ErrorHttpStatusCode.NOT_FOUND)).json(errorResponse(new NotFoundError(ErrorCodes.E3,ErrorMessages.E3,true,ErrorTypes.SYSTEM)));
};

export default handleNotFoundError;