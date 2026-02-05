import { Transaction } from 'sequelize';
import { WalletModel } from '../model/wallet.model';
import { TransactionModel } from '../model/transaction.model';
import { IdempotencyModel } from '../model/idempotency.model';
import { CreateWalletDto, WalletResponseDto, TransferFundsDto, TransferResponseDto, GetWalletBalanceDto, BalanceResponseDto } from '../dto/wallet.dto';
import { ValidationError, NotFoundError } from '@shared/errors/domain.errors';
import { v4 as uuidv4 } from 'uuid';
import Decimal from 'decimal.js';

export class WalletService {
  async createWallet(createWalletDto: CreateWalletDto): Promise<WalletResponseDto> {
    // check for existing wallet 
    const existingWallet = await WalletModel.findOne({
      where: {
        userId: createWalletDto.userId,
        currency: createWalletDto.currency,
      },
    });
    if (existingWallet) {
      throw new ValidationError(`User already has a wallet in ${createWalletDto.currency}`);
    }
    const wallet = await WalletModel.create({
      userId: createWalletDto.userId,
      balance: createWalletDto.initialBalance || 0,
      currency: createWalletDto.currency,
      status: 'ACTIVE',
    });
    return WalletResponseDto.fromModel(wallet);
  }

  async getWalletBalance(getBalanceDto: GetWalletBalanceDto): Promise<BalanceResponseDto> {
    const wallet = await WalletModel.findByPk(getBalanceDto.walletId);
    if (!wallet) {
      throw new NotFoundError(`Wallet not found: ${getBalanceDto.walletId}`);
    }
    return BalanceResponseDto.fromModel(wallet);
  }

  async transferFunds(transferDto: TransferFundsDto): Promise<TransferResponseDto> {
    // Check idempotency
    const existingRecord = await IdempotencyModel.findOne({
      where: { key: transferDto.idempotencyKey },
    });

    if (existingRecord) {
      if (existingRecord.expiresAt > new Date()) {
        return existingRecord.response as TransferResponseDto;
      }
      // Remove expired record
      await existingRecord.destroy();
    }

    // Execute transfer
    const result = await this.executeTransfer(transferDto);

    // Store idempotency record
    await IdempotencyModel.create({
      key: transferDto.idempotencyKey,
      response: result,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });

    return result;
  }

  private async executeTransfer(transferDto: TransferFundsDto): Promise<TransferResponseDto> {
    return await WalletModel.sequelize!.transaction(async (t: Transaction) => {
      // Find wallets with lock
      const fromWallet = await WalletModel.findByPk(transferDto.fromWalletId, {
        transaction: t,
        lock: true,
      });

      const toWallet = await WalletModel.findByPk(transferDto.toWalletId, {
        transaction: t,
        lock: true,
      });

      if (!fromWallet) {
        throw new NotFoundError(`Source wallet not found: ${transferDto.fromWalletId}`);
      }
      if (!toWallet) {
        throw new NotFoundError(`Destination wallet not found: ${transferDto.toWalletId}`);
      }
      
      if (fromWallet.status !== 'ACTIVE') {
        throw new ValidationError('Source wallet is not active');
      }
      if (toWallet.status !== 'ACTIVE') {
        throw new ValidationError('Destination wallet is not active');
      }
      if (fromWallet.currency !== toWallet.currency) {
        throw new ValidationError('Currency mismatch between wallets');
      }
      if (fromWallet.currency !== transferDto.currency) {
        throw new ValidationError('Transfer currency does not match wallet currency');
      }
      // Check sufficient funds
      const fromBalance = new Decimal(fromWallet.balance);
      const transferAmount = new Decimal(transferDto.amount);
      if (fromBalance.lessThan(transferAmount)) {
        throw new ValidationError(`Insufficient funds. Available: ${fromBalance.toString()}, Requested: ${transferAmount.toString()}`);
      }

      // Create pending transactions
      const transferOutTransaction = await TransactionModel.create({
        walletId: transferDto.fromWalletId,
        type: 'TRANSFER_OUT',
        amount: transferDto.amount,
        currency: transferDto.currency,
        status: 'PENDING',
        reference: transferDto.reference,
        description: transferDto.description,
      }, { transaction: t });

      const transferInTransaction = await TransactionModel.create({
        walletId: transferDto.toWalletId,
        type: 'TRANSFER_IN',
        amount: transferDto.amount,
        currency: transferDto.currency,
        status: 'PENDING',
        reference: transferDto.reference,
        description: transferDto.description,
        relatedTransactionId: transferOutTransaction.id,
      }, { transaction: t });

      try {
        // Update wallet balances
        const newFromBalance = fromBalance.minus(transferAmount);
        const newToBalance = new Decimal(toWallet.balance).plus(transferAmount);

        await fromWallet.update({
          balance: newFromBalance.toNumber(),
        }, { transaction: t });

        await toWallet.update({
          balance: newToBalance.toNumber(),
        }, { transaction: t });

        // Mark transactions as completed
        await transferOutTransaction.update({
          status: 'COMPLETED',
        }, { transaction: t });

        await transferInTransaction.update({
          status: 'COMPLETED',
        }, { transaction: t });

        return {
          transactionId: transferOutTransaction.id,
          fromWalletId: transferDto.fromWalletId,
          toWalletId: transferDto.toWalletId,
          amount: transferDto.amount,
          currency: transferDto.currency,
          status: 'COMPLETED',
          reference: transferDto.reference,
          description: transferDto.description,
          createdAt: transferOutTransaction.createdAt.toISOString(),
        };

      } catch (error) {
        // Mark transactions as failed
        await transferOutTransaction.update({
          status: 'FAILED',
        }, { transaction: t });

        await transferInTransaction.update({
          status: 'FAILED',
        }, { transaction: t });

        throw error;
      }
    });
}
}