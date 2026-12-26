import { sendError } from './utils/errors.js';

// Checks the request body against a Joi schema and replaces it with the cleaned-up value.
export const validate = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) return sendError(res, 400, error.details[0].message);
    req.body = value;
    next();
};
