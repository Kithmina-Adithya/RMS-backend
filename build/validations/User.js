"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUserValidation = exports.updateUserValidation = exports.createUserValidation = void 0;
const Joi = __importStar(require("joi"));
exports.createUserValidation = Joi.object({
    id: Joi.number().integer().positive().required().messages({
        'number.base': 'ID must be a number',
        'number.integer': 'ID must be an integer',
        'number.positive': 'ID must be positive',
        'any.required': 'Some thing is required'
    }),
    name: Joi.string().min(2).max(100).required().messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name must be less than 100 characters long'
    }),
    // email should have the @orelit.com domain
    // email: Joi.string().email().required().messages({
    //   'string.empty': 'Email is required',
    //   'string.email': 'Email must be a valid email address',
    //   'string.pattern.base': 'Email must be a valid @orelit.com email address'
    // }).pattern(/@orelit\.com$/),
    // add email validation for basic email
    email: Joi.string().email().required().messages({
        'string.empty': 'Email is required',
        'string.email': 'Email must be a valid email address'
    }),
    password: Joi.string().min(6).required().messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 6 characters long'
    }),
    profile_picture_url: Joi.string().uri().optional().messages({
        'string.uri': 'Profile picture URL must be a valid URL'
    }),
    is_active: Joi.boolean().optional().default(true),
    role_id: Joi.number().integer().positive().optional().allow(null).messages({
        'number.base': 'Role ID must be a number',
        'number.integer': 'Role ID must be an integer',
        'number.positive': 'Role ID must be positive'
    }),
    job_profile_id: Joi.number().integer().positive().optional().allow(null).messages({
        'number.base': 'Job Profile ID must be a number',
        'number.integer': 'Job Profile ID must be an integer',
        'number.positive': 'Job Profile ID must be positive'
    }),
    performedByUserId: Joi.number().integer().positive().required()
});
exports.updateUserValidation = Joi.object({
    id: Joi.number().integer().positive().required().messages({
        'number.base': 'ID must be a number',
        'number.integer': 'ID must be an integer',
        'number.positive': 'ID must be positive',
        'any.required': 'ID is required'
    }),
    name: Joi.string().min(2).max(100).optional(),
    password: Joi.string().min(6).optional(),
    profile_picture_url: Joi.string().uri().optional(),
    is_active: Joi.boolean().optional(),
    role_id: Joi.number().integer().positive().optional().allow(null),
    job_profile_id: Joi.number().integer().positive().optional().allow(null),
    performedByUserId: Joi.number().integer().positive().required()
}).min(1).messages({
    'object.min': 'At least one field must be provided for update'
});
exports.deleteUserValidation = Joi.object({
    id: Joi.number().integer().positive().required().messages({
        'number.base': 'ID must be a number',
        'number.integer': 'ID must be an integer',
        'number.positive': 'ID must be positive',
        'any.required': 'ID is required'
    })
});
