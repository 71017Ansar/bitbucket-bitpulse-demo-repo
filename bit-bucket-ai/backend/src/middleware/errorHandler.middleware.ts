import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

interface ErrorResponse {
    error: {
        message: string;
        code?: string;
        details?: any;
    };
}

export class AppError extends Error {
    statusCode: number;
    code?: string;
    isOperational: boolean;

    constructor(message: string, statusCode: number = 500, code?: string) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    let statusCode = 500;
    let message = 'Internal Server Error';
    let code: string | undefined;
    let details: any;

    if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        code = err.code;
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation Error';
        details = err.message;
    } else if (err.name === 'UnauthorizedError') {
        statusCode = 401;
        message = 'Unauthorized';
    } else {
        message = err.message || message;
    }

    // Log error
    logger.error(`[${req.method}] ${req.path}`, {
        statusCode,
        message,
        stack: err.stack,
        body: req.body,
        query: req.query,
    });

    const response: ErrorResponse = {
        error: {
            message,
            ...(code && { code }),
            ...(details && { details }),
        },
    };

    res.status(statusCode).json(response);
};

export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({
        error: {
            message: `Route ${req.method} ${req.path} not found`,
            code: 'ROUTE_NOT_FOUND',
        },
    });
};
