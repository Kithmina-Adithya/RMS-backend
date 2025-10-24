import * as Joi from "joi";

/**
 * Validation schema for public candidate signup (Career Page)
 */
export const publicCandidateSignupValidation = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    "string.empty": "Name is required",
    "string.min": "Name must be at least 2 characters long",
    "string.max": "Name must be less than 100 characters long",
  }),

  email: Joi.string().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Email must be a valid email address",
  }),

  phone_number: Joi.string()
    .pattern(/^(\+94|0)\d{9}$/)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base":
        "Phone number must start with 0 or +94 and contain 10 digits total (e.g., 0712345678 or +94712345678)",
    }),

  password: Joi.string()
  .pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/)
  .required()
  .messages({
    "string.empty": "Password is required",
    "string.pattern.base": "Password must have at least 8 chars, 1 uppercase, 1 number, and 1 special symbol."
  }),
});


export const publicCandidateSignInValidation = Joi.object({
  email: Joi.string().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Email must be a valid email address",
  }),

  password: Joi.string().min(6).max(50).required().messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters long",
    "string.max": "Password must be less than 50 characters long",
  }),
});


export const publicApplicationValidation = Joi.object({
  vacancy_id: Joi.number().integer().positive().required().messages({
    "number.base": "Vacancy ID must be a number",
    "any.required": "Vacancy ID is required",
  }),
});
