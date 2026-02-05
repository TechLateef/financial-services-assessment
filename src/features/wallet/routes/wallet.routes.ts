import { Router } from 'express';
import { WalletController } from '../controller/wallet.controller';
import { validateCreateWallet, validateTransferFunds, validateWalletId } from '@shared/middleware/validators';
import { asyncHandler } from '@shared/utils/async-handler';

const router = Router();
const walletController = new WalletController();

// Wallet routes
router.post('/wallets', 
  validateCreateWallet,
  asyncHandler(walletController.createWallet.bind(walletController))
);

router.get('/wallets/:walletId/balance',
  validateWalletId,
  asyncHandler(walletController.getBalance.bind(walletController))
);

// Transfer routes
router.post('/transfer',
  validateTransferFunds,
  asyncHandler(walletController.transfer.bind(walletController))
);

export default router;