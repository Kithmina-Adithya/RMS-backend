import { BaseError } from "./Errors";
import config from "../config/config";

export const errorResponse = (error: BaseError) => {
    return {
        code: error.type.charAt(0) + config.MICROSERVICE_NO + error.code,
        message: error.message,
    };
};
