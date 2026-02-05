import { Request, Response } from 'express';
import jsonResponse from 'express-json-responder';
import { StatusCodes } from 'http-status-codes';
import { WalletService } from '../service/wallet.service';
import { 
  CreateWalletDto, 
  TransferFundsDto, 
  GetWalletBalanceDto,
  createWalletSchema,
  transferFundsSchema,
  getWalletBalanceSchema
} from '../dto/wallet.dto';
import { ValidationError } from '@shared/errors/domain.errors';

export class WalletController {
  private walletService: WalletService;

  constructor() {
    this.walletService = new WalletService();
  }

  async createWallet(req: Request, res: Response): Promise<void> {
    try {
      // Validate request body
      const { error, value } = createWalletSchema.validate(req.body);
      if (error) {
        throw new ValidationError(error.details?.[0]?.message || 'Validation error');
      }

      const createWalletDto: CreateWalletDto = value;
      const result = await this.walletService.createWallet(createWalletDto);
      
      jsonResponse(StatusCodes.CREATED, res, result, 'Wallet created successfully');
    } catch (error: any) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
      jsonResponse(statusCode, res, null, error.message);
    }
  }

  async getBalance(req: Request, res: Response): Promise<void> {
    try {
      // Validate request params
      const { error, value } = getWalletBalanceSchema.validate({ walletId: req.params.walletId });
      if (error) {
        throw new ValidationError(error.details?.[0]?.message || 'Validation error');
      }

      const getBalanceDto: GetWalletBalanceDto = value;
      const result = await this.walletService.getWalletBalance(getBalanceDto);
      
      jsonResponse(StatusCodes.OK, res, result, 'Wallet balance retrieved successfully');
    } catch (error: any) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
      jsonResponse(statusCode, res, null, error.message);
    }
  }

  async transfer(req: Request, res: Response): Promise<void> {
    try {
      // Prepare transfer data
      const transferData = {
        fromWalletId: req.body.fromWalletId,
        toWalletId: req.body.toWalletId,
        amount: req.body.amount,
        currency: req.body.currency,
        idempotencyKey: req.headers['idempotency-key'] as string || req.body.idempotencyKey,
        reference: req.body.reference,
        description: req.body.description,
      };

      // Validate request body
      const { error, value } = transferFundsSchema.validate(transferData);
      if (error) {
        throw new ValidationError(error.details?.[0]?.message || 'Validation error');
      }

      const transferDto: TransferFundsDto = value;
      const result = await this.walletService.transferFunds(transferDto);
      
      jsonResponse(StatusCodes.CREATED, res, result, 'Transfer completed successfully');
    } catch (error: any) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
      jsonResponse(statusCode, res, null, error.message);
    }
  }
}