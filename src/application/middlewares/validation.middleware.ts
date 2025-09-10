import { ErrorCodes } from "../../config/error.codes";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { ErrorMessages } from "../../config/error.messages";
import { ErrorTypes } from "../../config/error.types";
import { BadRequestError } from "../../utils/Errors";
import { NextFunction, Request, Response, Router } from "express";

export const validateBody = (schema:any) => (req:any, res:any, next:any) => {
    const {
      error
    } = schema.validate(req.body);
    if (error) {
        throw new BadRequestError(ErrorCodes.E1,ErrorMessages.E1,true,ErrorTypes.BUSINESS);
    } else {
      next();
    }
  };

  export const validateParams = (schema:any) => (req:any, res:any, next:any) => {
    const {
      error
    } = schema.validate(req.params);
    if (error) {
      throw new BadRequestError(ErrorCodes.E2,ErrorMessages.E2,true,ErrorTypes.BUSINESS);
        // res.status(status.UNPROCESSABLE_ENTITY).send({
        //     code: status.UNPROCESSABLE_ENTITY,
        //     message: error.details[0].message,
        //     data:null
        // })
    } else {
      next();
    }
  };

  // Add this function for validating request body
  export const validationMiddleware = (schema: any) => (req: Request, res: Response, next: NextFunction) => {
      const { error } = schema.validate(req.body);
      if (error) {
          return res.status(ErrorHttpStatusCode.UNAUTHORIZED).json({
              success: false,
              message: error.details[0].message
          });
      }
      next();
  };