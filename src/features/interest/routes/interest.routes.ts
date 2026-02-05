import { Router } from 'express';
import { InterestController } from '../controller/interest.controller';
import { validateCreateAccount, validateCalculateInterest } from '@shared/middleware/validators';
import { asyncHandler } from '@shared/utils/async-handler';

const router = Router();
const interestController = new InterestController();

// Account routes
router.post('/accounts', 
  validateCreateAccount,
  asyncHandler(interestController.createAccount.bind(interestController))
);

// Interest calculation routes
router.post('/accounts/:accountId/calculate-interest',
  validateCalculateInterest,
  asyncHandler(interestController.calculateInterest.bind(interestController))
);

router.post('/calculate-daily-interest',
  asyncHandler(interestController.processDailyInterest.bind(interestController))
);

export default router;