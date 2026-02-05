import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import jsonResponse from 'express-json-responder';
import { StatusCodes } from 'http-status-codes';

// Wallet validators
const createWalletSchema = Joi.object({
  userId: Joi.string().required().messages({
    'string.empty': 'User ID is required',
    'any.required': 'User ID is required'
  }),
  initialBalance: Joi.number().min(0).optional().messages({
    'number.min': 'Initial balance cannot be negative'
  }),
  currency: Joi.string().valid('USD', 'EUR', 'GBP').required().messages({
    'string.empty': 'Currency is required',
    'any.only': 'Currency must be one of USD, EUR, GBP',
    'any.required': 'Currency is required'
  })
});

const transferFundsSchema = Joi.object({
  fromWalletId: Joi.string().required().messages({
    'string.empty': 'Source wallet ID is required',
    'any.required': 'Source wallet ID is required'
  }),
  toWalletId: Joi.string().required().messages({
    'string.empty': 'Destination wallet ID is required',
    'any.required': 'Destination wallet ID is required'
  }),
  amount: Joi.number().positive().required().messages({
    'number.positive': 'Amount must be positive',
    'any.required': 'Amount is required'
  }),
  currency: Joi.string().valid('NGN').required().messages({
    'string.empty': 'Currency is required',
    'any.only': 'Currency must be NGN',
    'any.required': 'Currency is required'
  }),
  idempotencyKey: Joi.string().optional(),
  reference: Joi.string().optional(),
  description: Joi.string().optional()
});

const walletIdSchema = Joi.object({
  walletId: Joi.string().required().messages({
    'string.empty': 'Wallet ID is required',
    'any.required': 'Wallet ID is required'
  })
});

// Interest validators
const createAccountSchema = Joi.object({
  userId: Joi.string().required().messages({
    'string.empty': 'User ID is required',
    'any.required': 'User ID is required'
  }),
  accountNumber: Joi.string().required().messages({
    'string.empty': 'Account number is required',
    'any.required': 'Account number is required'
  }),
  initialBalance: Joi.number().min(0).optional().messages({
    'number.min': 'Initial balance cannot be negative'
  }),
  currency: Joi.string().valid('USD', 'EUR', 'GBP').required().messages({
    'string.empty': 'Currency is required',
    'any.only': 'Currency must be one of USD, EUR, GBP',
    'any.required': 'Currency is required'
  })
});

const calculateInterestSchema = Joi.object({
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional().messages({
    'string.pattern.base': 'Date must be in YYYY-MM-DD format'
  })
});

const accountIdSchema = Joi.object({
  accountId: Joi.string().required().messages({
    'string.empty': 'Account ID is required',
    'any.required': 'Account ID is required'
  })
});

// Wallet validators
export const validateCreateWallet = (req: Request, res: Response, next: NextFunction) => {
  const { error } = createWalletSchema.validate(req.body);
  if (error) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: String(error.details?.[0]?.path?.[0] || 'unknown'),
      message: error.details?.[0]?.message || 'Validation error'
    });
  }
  next();
};

export const validateTransferFunds = (req: Request, res: Response, next: NextFunction) => {
  // Check for idempotency key in header or body
  const idempotencyKey = req.headers['idempotency-key'] || req.body.idempotencyKey;
  if (!idempotencyKey) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: 'idempotencyKey',
      message: 'Idempotency key is required (header: idempotency-key or body: idempotencyKey)'
    });
  }

  const { error } = transferFundsSchema.validate(req.body);
  if (error) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: String(error.details?.[0]?.path?.[0] || 'unknown'),
      message: error.details?.[0]?.message || 'Validation error'
    });
  }
  next();
};

export const validateWalletId = (req: Request, res: Response, next: NextFunction) => {
  const { error } = walletIdSchema.validate(req.params);
  if (error) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: String(error.details?.[0]?.path?.[0] || 'unknown'),
      message: error.details?.[0]?.message || 'Validation error'
    });
  }
  next();
};

// Interest validators
export const validateCreateAccount = (req: Request, res: Response, next: NextFunction) => {
  const { error } = createAccountSchema.validate(req.body);
  if (error) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: String(error.details?.[0]?.path?.[0] || 'unknown'),
      message: error.details?.[0]?.message || 'Validation error'
    });
  }
  next();
};

export const validateCalculateInterest = (req: Request, res: Response, next: NextFunction) => {
  const { error: paramsError } = accountIdSchema.validate(req.params);
  if (paramsError) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: String(paramsError.details?.[0]?.path?.[0] || 'unknown'),
      message: paramsError.details?.[0]?.message || 'Validation error'
    });
  }

  const { error: bodyError } = calculateInterestSchema.validate(req.body);
  if (bodyError) {
    return jsonResponse(StatusCodes.BAD_REQUEST, res, null, 'Validation failed', {
      field: String(bodyError.details?.[0]?.path?.[0] || 'unknown'),
      message: bodyError.details?.[0]?.message || 'Validation error'
    });
  }
  
  next();
};