import Joi from 'joi';
import { WalletModel } from '../model/wallet.model';

export interface CreateWalletDto {
  userId: string;
  initialBalance?: number;
  currency: string;
}

export const createWalletSchema = Joi.object({
  userId: Joi.string().uuid().required().messages({
    'string.uuid': 'User ID must be a valid UUID',
    'any.required': 'User ID is required'
  }),
  initialBalance: Joi.number().min(0).precision(2).default(0).messages({
    'number.min': 'Initial balance cannot be negative',
    'number.precision': 'Initial balance can have at most 2 decimal places'
  }),
  currency: Joi.string().valid('NGN').required().messages({
    'any.only': 'Currency must be NGN',
    'any.required': 'Currency is required'
  })
});

export class WalletResponseDto {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  status: string;
  createdAt: string;
  updatedAt: string;

  constructor(data: {
    id: string;
    userId: string;
    balance: number;
    currency: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  }) {
    this.id = data.id;
    this.userId = data.userId;
    this.balance = data.balance;
    this.currency = data.currency;
    this.status = data.status;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  static fromModel(wallet: WalletModel): WalletResponseDto {
    return new WalletResponseDto({
      id: wallet.id,
      userId: wallet.userId,
      balance: wallet.balance,
      currency: wallet.currency,
      status: wallet.status,
      createdAt: wallet.createdAt.toISOString(),
      updatedAt: wallet.updatedAt.toISOString(),
    });
  }
}

export interface TransferFundsDto {
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  currency: string;
  idempotencyKey: string;
  reference?: string;
  description?: string;
}

export const transferFundsSchema = Joi.object({
  fromWalletId: Joi.string().uuid().required().messages({
    'string.uuid': 'Source wallet ID must be a valid UUID',
    'any.required': 'Source wallet ID is required'
  }),
  toWalletId: Joi.string().uuid().required().messages({
    'string.uuid': 'Destination wallet ID must be a valid UUID',
    'any.required': 'Destination wallet ID is required'
  }),
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Amount must be positive',
    'number.precision': 'Amount can have at most 2 decimal places',
    'any.required': 'Amount is required'
  }),
  currency: Joi.string().valid('NGN').required().messages({
    'any.only': 'Currency must be NGN',
    'any.required': 'Currency is required'
  }),
  idempotencyKey: Joi.string().min(3).max(255).required().messages({
    'string.min': 'Idempotency key must be at least 3 characters',
    'string.max': 'Idempotency key cannot exceed 255 characters',
    'any.required': 'Idempotency key is required'
  }),
  reference: Joi.string().max(100).messages({
    'string.max': 'Reference cannot exceed 100 characters'
  }),
  description: Joi.string().max(500).messages({
    'string.max': 'Description cannot exceed 500 characters'
  })
}).custom((value, helpers) => {
  if (value.fromWalletId === value.toWalletId) {
    return helpers.error('any.custom', { message: 'Source and destination wallets cannot be the same' });
  }
  return value;
});

export interface TransferResponseDto {
  transactionId: string;
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  currency: string;
  status: string;
  reference?: string;
  description?: string;
  createdAt: string;
}

export interface GetWalletBalanceDto {
  walletId: string;
}

export const getWalletBalanceSchema = Joi.object({
  walletId: Joi.string().uuid().required().messages({
    'string.uuid': 'Wallet ID must be a valid UUID',
    'any.required': 'Wallet ID is required'
  })
});

export class BalanceResponseDto {
  walletId: string;
  balance: number;
  currency: string;
  lastUpdated: string;

  constructor(data: {
    walletId: string;
    balance: number;
    currency: string;
    lastUpdated: string;
  }) {
    this.walletId = data.walletId;
    this.balance = data.balance;
    this.currency = data.currency;
    this.lastUpdated = data.lastUpdated;
  }

  static fromModel(wallet: WalletModel): BalanceResponseDto {
    return new BalanceResponseDto({
      walletId: wallet.id,
      balance: wallet.balance,
      currency: wallet.currency,
      lastUpdated: wallet.updatedAt.toISOString(),
    });
  }
}