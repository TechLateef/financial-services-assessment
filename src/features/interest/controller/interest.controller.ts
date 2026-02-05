import { Request, Response } from 'express';
import jsonResponse from 'express-json-responder';
import { StatusCodes } from 'http-status-codes';
import { InterestService } from '../service/interest.service';
import { 
  CreateAccountDto, 
  CalculateInterestDto, 
  ProcessDailyInterestDto,
  createAccountSchema,
  calculateInterestSchema,
  processDailyInterestSchema
} from '../dto/interest.dto';
import { ValidationError } from '@shared/errors/domain.errors';

export class InterestController {
  private interestService: InterestService;

  constructor() {
    this.interestService = new InterestService();
  }

  async createAccount(req: Request, res: Response): Promise<void> {
    try {
      // Validate request body
      const { error, value } = createAccountSchema.validate(req.body);
      if (error) {
        throw new ValidationError(error.details?.[0]?.message || 'Validation error');
      }

      const createAccountDto: CreateAccountDto = value;
      const result = await this.interestService.createAccount(createAccountDto);
      
      jsonResponse(StatusCodes.CREATED, res, result, 'Account created successfully');
    } catch (error: any) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
      jsonResponse(statusCode, res, null, error.message);
    }
  }

  async calculateInterest(req: Request, res: Response): Promise<void> {
    try {
      // Validate request data
      const requestData = {
        accountId: req.params.accountId,
        date: req.body.date
      };
      
      const { error, value } = calculateInterestSchema.validate(requestData);
      if (error) {
        throw new ValidationError(error.details?.[0]?.message || 'Validation error');
      }

      const calculateDto: CalculateInterestDto = value;
      const result = await this.interestService.calculateInterest(calculateDto);
      
      jsonResponse(StatusCodes.OK, res, result, 'Interest calculated successfully');
    } catch (error: any) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
      jsonResponse(statusCode, res, null, error.message);
    }
  }

  async processDailyInterest(req: Request, res: Response): Promise<void> {
    try {
      // Validate request body
      const { error, value } = processDailyInterestSchema.validate(req.body);
      if (error) {
        throw new ValidationError(error.details?.[0]?.message || 'Validation error');
      }

      const processDto: ProcessDailyInterestDto = value;
      const result = await this.interestService.processDailyInterest(processDto);
      
      jsonResponse(StatusCodes.OK, res, result, `Processed interest for ${result.accountsProcessed} accounts`);
    } catch (error: any) {
      const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
      jsonResponse(statusCode, res, null, error.message);
    }
  }
}