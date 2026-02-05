import { Request, Response, NextFunction } from 'express';
import jsonResponse from 'express-json-responder';
import { StatusCodes } from 'http-status-codes';
import { BaseError } from '@shared/errors/domain.errors';

export const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error occurred:', error);

  if (error instanceof BaseError) {
    return jsonResponse(error.statusCode, res, null, error.message);
  }

  // Handle Sequelize validation errors
  if (error.name === 'SequelizeValidationError') {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation error', {
      details: (error as any).errors?.map((e: any) => ({
        field: e.path,
        message: e.message
      }))
    });
  }

  // Handle Sequelize unique constraint errors
  if (error.name === 'SequelizeUniqueConstraintError') {
    return jsonResponse(StatusCodes.CONFLICT, res, null, 'Resource already exists');
  }

  // Handle Sequelize database connection errors
  if (error.name === 'SequelizeConnectionError') {
    return jsonResponse(StatusCodes.SERVICE_UNAVAILABLE, res, null, 'Database connection error');
  }

  // Default error
  jsonResponse(StatusCodes.INTERNAL_SERVER_ERROR, res, null, 'Internal server error');
};

export const notFoundHandler = (req: Request, res: Response) => {
  jsonResponse(StatusCodes.NOT_FOUND, res, null, `Route ${req.method} ${req.originalUrl} not found`);
};