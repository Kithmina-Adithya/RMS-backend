"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorResponse = void 0;
const config_1 = __importDefault(require("../config/config"));
const errorResponse = (error) => {
    return {
        code: error.type.charAt(0) + config_1.default.MICROSERVICE_NO + error.code,
        message: error.message,
    };
};
exports.errorResponse = errorResponse;
