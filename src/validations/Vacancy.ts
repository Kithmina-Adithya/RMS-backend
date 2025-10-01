import * as Joi from "joi";

export const createVacancyValidation = Joi.object({ // job_profile_id, vacancy_count, start_date, end_date, cv_selectors {user_id, user_id}, interview_process {"name1", "name2"}, performedByUserId
  job_profile_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Job profile ID must be a number',
    'number.integer': 'Job profile ID must be an integer',
    'number.positive': 'Job profile ID must be a positive number',
    'any.required': 'Job profile ID is required'
    }),

    count: Joi.number().integer().min(1).required().messages({
    'number.base': 'Vacancy count must be a number',
    'number.integer': 'Vacancy count must be an integer',
    'number.min': 'Vacancy count must be at least 1',
    'any.required': 'Vacancy count is required'
    }),

    start_date: Joi.date().required().messages({
    'date.base': 'Start date must be a valid date',
    'any.required': 'Start date is required'
    }),

    end_date: Joi.date().greater(Joi.ref('start_date')).required().messages({
    'date.base': 'End date must be a valid date',
    'date.greater': 'End date must be after start date',
    'any.required': 'End date is required'
    }),

    cv_selectors: Joi.array().items(
    Joi.number().integer().positive().messages({
        'number.base': 'CV selector user ID must be a number',
        'number.integer': 'CV selector user ID must be an integer',
        'number.positive': 'CV selector user ID must be a positive number'
    })
    ).messages({
    'array.base': 'CV selectors must be an array',
    }),

    interview_process: Joi.array().items(
    Joi.string().min(2).max(100).messages({
        'string.base': 'Interview process name must be a string',
        'string.min': 'Interview process name must be at least 2 characters long',
        'string.max': 'Interview process name must be at most 100 characters long'
    })
    ).messages({
    'array.base': 'Interview process must be an array',
    }),

    performedByUserId: Joi.number().integer().positive().required().messages({
    'number.base': 'Performed by user ID must be a number',
    'number.integer': 'Performed by user ID must be an integer',
    'number.positive': 'Performed by user ID must be a positive number',
    'any.required': 'Performed by user ID is required'
    }),
});

export const updateVacancyValidation = Joi.object({ 
    job_profile_id: Joi.number().integer().positive().required().messages({
        'number.base': 'Job profile ID must be a number',
        'number.integer': 'Job profile ID must be an integer',
        'number.positive': 'Job profile ID must be a positive number',
        'any.required': 'Job profile ID is required'
        }),
    vacancy_id: Joi.number().integer().positive().required().messages({
        'number.base': 'Vacancy ID must be a number',
        'number.integer': 'Vacancy ID must be an integer',
        'number.positive': 'Vacancy ID must be a positive number',
        'any.required': 'Vacancy ID is required'
        }),
    count: Joi.number().integer().min(1).required().messages({
        'number.base': 'Vacancy count must be a number',
        'number.integer': 'Vacancy count must be an integer',
        'number.min': 'Vacancy count must be at least 1',
        'any.required': 'Vacancy count is required'
        }),
    start_date: Joi.date().required().messages({
        'date.base': 'Start date must be a valid date',
        'any.required': 'Start date is required'
        }),
    end_date: Joi.date().greater(Joi.ref('start_date')).required().messages({
        'date.base': 'End date must be a valid date',
        'date.greater': 'End date must be after start date',
        'any.required': 'End date is required'
        }),
    interview_process: Joi.array().items(
    Joi.string().min(2).max(100).messages({
        'string.base': 'Interview process name must be a string',
        'string.min': 'Interview process name must be at least 2 characters long',
        'string.max': 'Interview process name must be at most 100 characters long'
    })
    ).messages({
        'array.base': 'Interview process must be an array',
    }),
    added_selectors: Joi.array().items(
        Joi.number().integer().positive().messages({
            'number.base': 'Added selector user ID must be a number',
            'number.integer': 'Added selector user ID must be an integer',
            'number.positive': 'Added selector user ID must be a positive number'
        })
        ).messages({
        'array.base': 'Added selectors must be an array',
        }),
    removed_selectors: Joi.array().items(
        Joi.number().integer().positive().messages({
            'number.base': 'Removed selector user ID must be a number',
            'number.integer': 'Removed selector user ID must be an integer',
            'number.positive': 'Removed selector user ID must be a positive number'
        })
        ).messages({
        'array.base': 'Removed selectors must be an array',
        }),
    performedByUserId: Joi.number().integer().positive().required().messages({
        'number.base': 'Performed by user ID must be a number',
        'number.integer': 'Performed by user ID must be an integer',    
        'number.positive': 'Performed by user ID must be a positive number',
        'any.required': 'Performed by user ID is required'
        }),
});