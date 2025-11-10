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

    job_type: Joi.string().messages({
        'string.base': 'Job type must be a string',
        'any.only': 'Job type must be one of Full-Time, Part-Time, Contract, Internship, Temporary',
        'any.required': 'Job type is required'
        }),
        
    description: Joi.string().min(10).max(5000).messages({
        'string.base': 'Description must be a string',
        'string.min': 'Description must be at least 10 characters long',
        'string.max': 'Description must be at most 5000 characters long',
        'any.required': 'Description is required'
        }),

    requirements: Joi.string().min(10).max(5000).messages({
        'string.base': 'Requirements must be a string',
        'string.min': 'Requirements must be at least 10 characters long',
        'string.max': 'Requirements must be at most 5000 characters long',
        'any.required': 'Requirements are required'
        }),
        
    additional_details: Joi.string().min(0).max(5000).allow(null, '').messages({
        'string.base': 'Additional details must be a string',
        'string.min': 'Additional details must be at least 0 characters long',
        'string.max': 'Additional details must be at most 5000 characters long',
        }),

    work_location_type: Joi.string().messages({
        'string.base': 'Work location type must be a string',
        'any.only': 'Work location type must be one of On-site, Remote, Hybrid',
        'any.required': 'Work location type is required'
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
    job_type: Joi.string().messages({
        'string.base': 'Job type must be a string',
        'any.only': 'Job type must be one of Full-Time, Part-Time, Contract, Internship, Temporary',
        'any.required': 'Job type is required'
        }),
    description: Joi.string().min(10).max(5000).messages({
        'string.base': 'Description must be a string',
        'string.min': 'Description must be at least 10 characters long',
        'string.max': 'Description must be at most 5000 characters long',
        'any.required': 'Description is required'
        }),
    requirements: Joi.string().min(10).max(5000).messages({
        'string.base': 'Requirements must be a string',
        'string.min': 'Requirements must be at least 10 characters long',
        'string.max': 'Requirements must be at most 5000 characters long',
        'any.required': 'Requirements are required'
        }),
    additional_details: Joi.string().min(0).max(5000).allow(null, '').messages({
        'string.base': 'Additional details must be a string',
        'string.min': 'Additional details must be at least 0 characters long',
        'string.max': 'Additional details must be at most 5000 characters long',
        }),
    work_location_type: Joi.string().messages({
        'string.base': 'Work location type must be a string',
        'any.only': 'Work location type must be one of On-site, Remote, Hybrid',
        'any.required': 'Work location type is required'
        }),
    performedByUserId: Joi.number().integer().positive().required().messages({
        'number.base': 'Performed by user ID must be a number',
        'number.integer': 'Performed by user ID must be an integer',    
        'number.positive': 'Performed by user ID must be a positive number',
        'any.required': 'Performed by user ID is required'
        }),
});

export const updateCareerPageDetailsValidation = Joi.object({
    vacancy_id: Joi.number().integer().positive().required().messages({
        'number.base': 'Vacancy ID must be a number',
        'number.integer': 'Vacancy ID must be an integer',
        'number.positive': 'Vacancy ID must be a positive number',
        'any.required': 'Vacancy ID is required'
        }),
    job_type: Joi.string().messages({
        'string.base': 'Job type must be a string',
        'any.only': 'Job type must be one of Full-Time, Part-Time, Contract, Internship, Temporary',
        'any.required': 'Job type is required'
        }),
    description: Joi.string().min(10).max(5000).messages({
        'string.base': 'Description must be a string',
        'string.min': 'Description must be at least 10 characters long',
        'string.max': 'Description must be at most 5000 characters long',
        'any.required': 'Description is required'
        }),
    requirements: Joi.string().min(10).max(5000).messages({
        'string.base': 'Requirements must be a string',
        'string.min': 'Requirements must be at least 10 characters long',
        'string.max': 'Requirements must be at most 5000 characters long',
        'any.required': 'Requirements are required'
        }),
    additional_details: Joi.string().min(0).max(5000).allow(null, '').messages({
        'string.base': 'Additional details must be a string',
        'string.min': 'Additional details must be at least 0 characters long',
        'string.max': 'Additional details must be at most 5000 characters long',
        }),
    work_location_type: Joi.string().messages({
        'string.base': 'Work location type must be a string',
        'any.only': 'Work location type must be one of On-site, Remote, Hybrid',
        'any.required': 'Work location type is required'
        }),
    performedByUserId: Joi.number().integer().positive().required().messages({
        'number.base': 'Performed by user ID must be a number',
        'number.integer': 'Performed by user ID must be an integer',
        'number.positive': 'Performed by user ID must be a positive number',
        'any.required': 'Performed by user ID is required'
        }),
});