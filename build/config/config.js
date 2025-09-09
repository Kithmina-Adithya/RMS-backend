"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
if (process.env.NODE_ENV == 'local') {
    dotenv_1.default.config({ debug: true, override: true });
}
exports.default = {
    MICROSERVICE_NO: process.env.MICROSERVICE_NO,
    API_VERSION_PREFIX_V1: process.env.API_VERSION_PREFIX_V1,
    PORT: process.env.PORT || 4001,
    LOG_LEVEL: process.env.LOG_LEVEL,
    MONGO_DB_URL: process.env.MONGO_DB_URL,
};
