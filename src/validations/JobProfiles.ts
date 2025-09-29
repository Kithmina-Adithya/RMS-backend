import * as Joi from 'joi';
import { report } from 'process';

export const createJobProfileValidation = Joi.object({
  job_profile_title: Joi.string().min(2).max(150).required().messages({
    'string.empty': 'Job title is required',
    'string.min': 'Job title must be at least 2 characters long',
    'string.max': 'Job title must be less than 150 characters long'
  }),
  
  department_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Department ID must be a number',
    'number.integer': 'Department ID must be an integer',
    'number.positive': 'Department ID must be a positive number',
    'any.required': 'Department ID is required'
  }),
  
  skills: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Skills must be less than 2000 characters long'
  }),
  
  values: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Values must be less than 2000 characters long'
  }),

  knowledge: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Knowledge must be less than 2000 characters long'
  }),
  
  experience: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Experience must be less than 2000 characters long'
  }),

  certifications: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Certifications must be less than 2000 characters long'
  }),
  carder_amount: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Carder amount must be a number',
    'number.integer': 'Carder amount must be an integer',
    'number.min': 'Carder amount cannot be negative'
  }),
  
  reporting_job_id: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Reporting job ID must be a number',
    'number.integer': 'Reporting job ID must be an integer',
    'number.min': 'Reporting job ID cannot be negative'
  }),

  performedByUserId: Joi.number().integer().positive().required().messages({
    'number.base': 'Performed by user ID must be a number',
    'number.integer': 'Performed by user ID must be an integer',
    'number.positive': 'Performed by user ID must be a positive number',
    'any.required': 'Performed by user ID is required'
  })
});

export const updatePendingJobProfileValidation = Joi.object({

  job_profile_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Job profile ID must be a number',
    'number.integer': 'Job profile ID must be an integer',
    'number.positive': 'Job profile ID must be a positive number',
    'any.required': 'Job profile ID is required'
  }),

  job_profile_title: Joi.string().min(2).max(150).optional().messages({
    'string.empty': 'Job title cannot be empty',
    'string.min': 'Job title must be at least 2 characters long',
    'string.max': 'Job title must be less than 150 characters long'
  }),
  
  department_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Department ID must be a number',
    'number.integer': 'Department ID must be an integer',
    'number.positive': 'Department ID must be a positive number',
    'any.required': 'Department ID is required'
  }),
  
  skills: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Skills must be less than 2000 characters long'
  }),
  
  values: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Values must be less than 2000 characters long'
  }),

  knowledge: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Knowledge must be less than 2000 characters long'
  }),
  
  experience: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Experience must be less than 2000 characters long'
  }),

  certifications: Joi.string().optional().allow('').max(2000).messages({
    'string.max': 'Certifications must be less than 2000 characters long'
  }),
  carder_amount: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Carder amount must be a number',
    'number.integer': 'Carder amount must be an integer',
    'number.min': 'Carder amount cannot be negative'
  }),
  
  reporting_job_id: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Reporting job ID must be a number',
    'number.integer': 'Reporting job ID must be an integer',
    'number.min': 'Reporting job ID cannot be negative'
  }),

  performedByUserId: Joi.number().integer().positive().required().messages({
    'number.base': 'Performed by user ID must be a number',
    'number.integer': 'Performed by user ID must be an integer',
    'number.positive': 'Performed by user ID must be a positive number',
    'any.required': 'Performed by user ID is required'
  })
});

export const updateJobProfileValidation = Joi.object({
  job_profile_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Job profile ID must be a number',
    'number.integer': 'Job profile ID must be an integer',
    'number.positive': 'Job profile ID must be a positive number',
    'any.required': 'Job profile ID is required'
  }),
  
  job_profile_title: Joi.string().min(2).max(150).optional().messages({
    'string.empty': 'Job title cannot be empty',
    'string.min': 'Job title must be at least 2 characters long',
    'string.max': 'Job title must be less than 150 characters long'
  }),

  carder_amount: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Carder amount must be a number',
    'number.integer': 'Carder amount must be an integer',
    'number.min': 'Carder amount cannot be negative'
  }),

  reporting_job_id: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Reporting job ID must be a number',
    'number.integer': 'Reporting job ID must be an integer',
    'number.min': 'Reporting job ID cannot be negative'
  }),

  performedByUserId: Joi.number().integer().positive().required().messages({
    'number.base': 'Performed by user ID must be a number',
    'number.integer': 'Performed by user ID must be an integer',
    'number.positive': 'Performed by user ID must be a positive number',
    'any.required': 'Performed by user ID is required'
  }),
});