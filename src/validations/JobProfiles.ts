import * as Joi from 'joi';
import { z } from 'zod';

export const createJobProfileValidation = Joi.object({
  job_title: Joi.string().min(2).max(150).required().messages({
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
  
  designation: Joi.string().min(2).max(100).required().messages({
    'string.empty': 'Designation is required',
    'string.min': 'Designation must be at least 2 characters long',
    'string.max': 'Designation must be less than 100 characters long'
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
  
  approved_by: Joi.number().integer().positive().optional().messages({
    'number.base': 'Approved by must be a number',
    'number.integer': 'Approved by must be an integer',
    'number.positive': 'Approved by must be a positive number'
  }),
  
  is_approved: Joi.boolean().optional().messages({
    'boolean.base': 'Is approved must be a boolean value'
  }),
  
  is_active: Joi.boolean().optional().messages({
    'boolean.base': 'Is active must be a boolean value'
  }),
  
  performedByUserId: Joi.number().integer().positive().required().messages({
    'number.base': 'Performed by user ID must be a number',
    'number.integer': 'Performed by user ID must be an integer',
    'number.positive': 'Performed by user ID must be a positive number',
    'any.required': 'Performed by user ID is required'
  })
});

export const createJobProfileWithPdfValidation = z.object({
    job_profile_title: z
        .string()
        .min(1, "Job profile title is required")
        .max(200, "Job profile title must be less than 200 characters"),
    
    department_id: z
        .string()
        .transform(val => parseInt(val))
        .refine(val => !isNaN(val) && val > 0, "Valid department ID is required"),
    
    performedByUserId: z
        .string()
        .transform(val => parseInt(val))
        .refine(val => !isNaN(val) && val > 0, "Valid user ID is required")
});