import * as Joi from 'joi';

export const createCandidateValidation = Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name must be less than 100 characters long'
    }),
    email: Joi.string().email().required().messages({ 
        'string.empty': 'Email is required',
        'string.email': 'Email must be a valid email address'
    }),
    phone_number: Joi.string().pattern(/^[0-9+\-() ]{7,15}$/).optional().messages({
        'string.pattern.base': 'Phone number must be a valid format'
    }),
    join_date: Joi.date().optional().messages({
        'date.base': 'Join date must be a valid date'
    }),
    status: Joi.string().valid('Active', 'Inactive', 'Pending').optional().messages({
        'string.valid': 'Status must be one of the following: Active, Inactive, Pending'
    }),
    performedByUserId: Joi.number().integer().positive().required().messages({
        'number.base': 'Performed By User ID must be a number',
        'number.integer': 'Performed By User ID must be an integer',
        'number.positive': 'Performed By User ID must be positive',
        'any.required': 'Performed By User ID is required'
    })
});

export const extractCandidateApplicationsValidation = Joi.object({
    job_profile_id: Joi.number().integer().positive().required().messages({
        'number.base': 'Job Profile ID must be a number',
        'number.integer': 'Job Profile ID must be an integer',
        'number.positive': 'Job Profile ID must be positive',
        'any.required': 'Job Profile ID is required'
    }),
    performedByUserId: Joi.number().integer().positive().required().messages({
        'number.base': 'Performed By User ID must be a number',
        'number.integer': 'Performed By User ID must be an integer',
        'number.positive': 'Performed By User ID must be positive',
        'any.required': 'Performed By User ID is required'
    })
});
