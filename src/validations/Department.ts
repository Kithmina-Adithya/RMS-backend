import * as Joi from 'joi';

export const createDepartmentValidation = Joi.object({
    department_name: Joi.string().min(2).max(100).required(),
    department_head_id: Joi.number().optional().allow(null),
    is_active: Joi.boolean().required(),
    performedByUserId: Joi.number().required()
});
