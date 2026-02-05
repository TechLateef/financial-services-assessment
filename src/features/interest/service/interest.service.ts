import Decimal from 'decimal.js';
import { Transaction } from 'sequelize';
import { AccountModel } from '../model/account.model';
import { InterestCalculationModel } from '../model/interest-calculation.model';
import { 
  CreateAccountDto, 
  AccountResponseDto, 
  CalculateInterestDto, 
  InterestCalculationResponseDto, 
  ProcessDailyInterestDto, 
  BatchInterestResponseDto 
} from '../dto/interest.dto';
import { ValidationError, NotFoundError } from '@shared/errors/domain.errors';

export class InterestService {
  private readonly ANNUAL_INTEREST_RATE = new Decimal('0.275'); // 27.5%

  async createAccount(createAccountDto: CreateAccountDto): Promise<AccountResponseDto> {
    // Check if account number already exists
    const existingAccount = await AccountModel.findOne({
      where: { accountNumber: createAccountDto.accountNumber },
    });

    if (existingAccount) {
      throw new ValidationError(`Account number already exists: ${createAccountDto.accountNumber}`);
    }

    // Create new account
    const account = await AccountModel.create({
      userId: createAccountDto.userId,
      accountNumber: createAccountDto.accountNumber,
      balance: createAccountDto.initialBalance,
      currency: createAccountDto.currency,
      interestRate: this.ANNUAL_INTEREST_RATE.toNumber(),
      status: 'ACTIVE',
    });

    return AccountResponseDto.fromModel(account);
  }

  async calculateInterest(calculateDto: CalculateInterestDto): Promise<InterestCalculationResponseDto> {
    const calculationDate = calculateDto.date ? new Date(calculateDto.date) : new Date();
    
    if (!calculateDto.accountId) {
      throw new ValidationError('Account ID is required');
    }

    const account = await AccountModel.findByPk(calculateDto.accountId);
    if (!account) {
      throw new NotFoundError(`Account not found: ${calculateDto.accountId}`);
    }

    if (account.status !== 'ACTIVE') {
      throw new ValidationError('Cannot calculate interest for inactive account');
    }

    // Check if calculation already exists for this date
    const existingCalculation = await InterestCalculationModel.findOne({
      where: {
        accountId: calculateDto.accountId,
        calculationDate: calculationDate,
      },
    });

    if (existingCalculation) {
      return InterestCalculationResponseDto.fromModel(existingCalculation);
    }

    // Calculate interest
    const result = await this.performInterestCalculation(account, calculationDate);
    return result;
  }

  async processDailyInterest(processDto: ProcessDailyInterestDto): Promise<BatchInterestResponseDto> {
    const calculationDate = processDto.date ? new Date(processDto.date) : new Date();

    // Get all active accounts
    const activeAccounts = await AccountModel.findAll({
      where: { status: 'ACTIVE' },
    });

    const calculations: InterestCalculationResponseDto[] = [];
    let totalInterestCalculated = 0;

    // Process each account in a transaction
    for (const account of activeAccounts) {
      try {
        // Check if already calculated for this date
        const existingCalculation = await InterestCalculationModel.findOne({
          where: {
            accountId: account.id,
            calculationDate: calculationDate,
          },
        });

        if (!existingCalculation) {
          const calculation = await this.performInterestCalculation(account, calculationDate);
          calculations.push(calculation);
          totalInterestCalculated += calculation.interestAmount;
        }
      } catch (error) {
        console.error(`Error processing interest for account ${account.id}:`, error);
        // Continue with other accounts
      }
    }

    return {
      processedDate: calculationDate.toISOString().split('T')[0],
      accountsProcessed: calculations.length,
      totalInterestCalculated: totalInterestCalculated,
      calculations: calculations,
    } as BatchInterestResponseDto;
  }

  private async performInterestCalculation(
    account: AccountModel, 
    calculationDate: Date
  ): Promise<InterestCalculationResponseDto> {
    return await AccountModel.sequelize!.transaction(async (t: Transaction) => {
      // Lock the account for update
      const lockedAccount = await AccountModel.findByPk(account.id, {
        transaction: t,
        lock: true,
      });

      if (!lockedAccount) {
        throw new NotFoundError(`Account not found: ${account.id}`);
      }

      const previousBalance = new Decimal(lockedAccount.balance);
      const interestRate = new Decimal(lockedAccount.interestRate);
      
      // Determine days in year (handle leap years)
      const year = calculationDate.getFullYear();
      const daysInYear = this.isLeapYear(year) ? 366 : 365;
      
      // Calculate daily interest: (balance * annual_rate) / days_in_year
      const dailyInterestRate = interestRate.dividedBy(daysInYear);
      const interestAmount = previousBalance.times(dailyInterestRate);
      const newBalance = previousBalance.plus(interestAmount);

      // Update account balance
      await lockedAccount.update({
        balance: newBalance.toNumber(),
      }, { transaction: t });

      // Record the calculation
      const calculation = await InterestCalculationModel.create({
        accountId: account.id,
        calculationDate: calculationDate,
        previousBalance: previousBalance.toNumber(),
        interestAmount: interestAmount.toNumber(),
        newBalance: newBalance.toNumber(),
        interestRate: interestRate.toNumber(),
        daysInYear: daysInYear,
      }, { transaction: t });

      return InterestCalculationResponseDto.fromModel(calculation);
    });
  }

  private isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }
}