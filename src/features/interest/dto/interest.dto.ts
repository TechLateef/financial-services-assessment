import Joi from 'joi';
import { AccountModel } from '../model/account.model';
import { InterestCalculationModel } from '../model/interest-calculation.model';

export interface CreateAccountDto {
  userId: string;
  accountNumber: string;
  initialBalance: number;
  currency: string;
}

export const createAccountSchema = Joi.object({
  userId: Joi.string().uuid().required().messages({
    'string.uuid': 'User ID must be a valid UUID',
    'any.required': 'User ID is required'
  }),
  accountNumber: Joi.string().min(3).max(50).required().messages({
    'string.min': 'Account number must be at least 3 characters',
    'string.max': 'Account number cannot exceed 50 characters',
    'any.required': 'Account number is required'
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

export class AccountResponseDto {
  id: string;
  userId: string;
  accountNumber: string;
  balance: number;
  currency: string;
  interestRate: number;
  status: string;
  createdAt: string;
  updatedAt: string;

  constructor(data: {
    id: string;
    userId: string;
    accountNumber: string;
    balance: number;
    currency: string;
    interestRate: number;
    status: string;
    createdAt: string;
    updatedAt: string;
  }) {
    this.id = data.id;
    this.userId = data.userId;
    this.accountNumber = data.accountNumber;
    this.balance = data.balance;
    this.currency = data.currency;
    this.interestRate = data.interestRate;
    this.status = data.status;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  static fromModel(account: AccountModel): AccountResponseDto {
    return new AccountResponseDto({
      id: account.id,
      userId: account.userId,
      accountNumber: account.accountNumber,
      balance: account.balance,
      currency: account.currency,
      interestRate: account.interestRate,
      status: account.status,
      createdAt: account.createdAt.toISOString(),
      updatedAt: account.updatedAt.toISOString(),
    });
  }
}

export interface CalculateInterestDto {
  accountId?: string;
  date?: string; // YYYY-MM-DD format, defaults to today
}

export const calculateInterestSchema = Joi.object({
  accountId: Joi.string().uuid().messages({
    'string.uuid': 'Account ID must be a valid UUID'
  }),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
    'string.pattern.base': 'Date must be in YYYY-MM-DD format'
  })
});

export class InterestCalculationResponseDto {
  accountId: string;
  date: string;
  previousBalance: number;
  interestAmount: number;
  newBalance: number;
  interestRate: number;
  daysInYear: number;
  calculatedAt: string;

  constructor(data: {
    accountId: string;
    date: string;
    previousBalance: number;
    interestAmount: number;
    newBalance: number;
    interestRate: number;
    daysInYear: number;
    calculatedAt: string;
  }) {
    this.accountId = data.accountId;
    this.date = data.date;
    this.previousBalance = data.previousBalance;
    this.interestAmount = data.interestAmount;
    this.newBalance = data.newBalance;
    this.interestRate = data.interestRate;
    this.daysInYear = data.daysInYear;
    this.calculatedAt = data.calculatedAt;
  }

  static fromModel(calculation: InterestCalculationModel): InterestCalculationResponseDto {
    const calculationDate = calculation.calculationDate || new Date();
    const createdAt = calculation.createdAt || new Date();
    
    return new InterestCalculationResponseDto({
      accountId: calculation.accountId,
      date: calculationDate.toISOString().split('T')[0]!,
      previousBalance: calculation.previousBalance,
      interestAmount: calculation.interestAmount,
      newBalance: calculation.newBalance,
      interestRate: calculation.interestRate,
      daysInYear: calculation.daysInYear,
      calculatedAt: createdAt.toISOString(),
    });
  }
}

export interface ProcessDailyInterestDto {
  date?: string; // YYYY-MM-DD format, defaults to today
}

export const processDailyInterestSchema = Joi.object({
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
    'string.pattern.base': 'Date must be in YYYY-MM-DD format'
  })
});

export interface BatchInterestResponseDto {
  processedDate: string;
  accountsProcessed: number;
  totalInterestCalculated: number;
  calculations: InterestCalculationResponseDto[];
}