import * as Joi from 'joi';

export const createDepartmentValidation = Joi.object({
    department_name: Joi.string().min(2).max(100).required(),
    is_active: Joi.boolean().required()
});
