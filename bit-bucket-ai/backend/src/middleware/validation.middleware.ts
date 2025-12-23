import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { AppError } from './errorHandler.middleware';

export const validate = (validations: ValidationChain[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        // Execute all validations
        for (const validation of validations) {
            const result = await validation.run(req);
        }

        // Check for errors
        const errors = validationResult(req);
        if (errors.isEmpty()) {
            return next();
        }

        const extractedErrors = errors.array().map((err: any) => ({
            field: err.path,
            message: err.msg,
            value: err.value,
        }));

        throw new AppError('Validation failed', 400, 'VALIDATION_ERROR');
    };
};
