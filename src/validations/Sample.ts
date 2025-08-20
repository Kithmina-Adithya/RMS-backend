import Joi from "joi";

export const SampleAdd = Joi.object({
    title: Joi.string().required(),
});

export const SampleUpdate = Joi.object({
    title: Joi.string().required(),
    status: Joi.string().required(),
});

export const SampleParam = Joi.object({
    id: Joi.number().required(),
});
