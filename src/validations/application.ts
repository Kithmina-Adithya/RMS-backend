import * as Joi from 'joi';

export const saveApplicationValidation = Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name must be less than 100 characters long'
    }),
    email: Joi.string().email().required().messages({ 
        'string.empty': 'Email is required',
        'string.email': 'Email must be a valid email address'
    }),
    phone_number: Joi.string().pattern(/^[0-9+\-() ]{7,15}$/).required().messages({
        'string.empty': 'Phone number is required',
        'string.pattern.base': 'Phone number must be a valid format'
    }),
    performedByUserId: Joi.number().integer().positive().required().messages({
        'number.base': 'Performed By User ID must be a number',
        'number.integer': 'Performed By User ID must be an integer',
        'number.positive': 'Performed By User ID must be positive',
        'any.required': 'Performed By User ID is required'
    }),
    job_profile_id: Joi.number().integer().positive().required().messages({
        'number.base': 'Job Profile ID must be a number',
        'number.integer': 'Job Profile ID must be an integer',
        'number.positive': 'Job Profile ID must be positive',
        'any.required': 'Job Profile ID is required'
    }),
    stored_cv_filename: Joi.string().optional().allow(''),
    stored_cv_path: Joi.string().optional().allow(''),
    extractedData: Joi.object().required().messages({
        'any.required': 'Extracted CV data is required',
        'object.base': 'Extracted data must be an object'
    })
});