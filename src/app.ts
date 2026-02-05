import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import walletRoutes from '@features/wallet/routes/wallet.routes';
import interestRoutes from '@features/interest/routes/interest.routes';
import { SchedulerService } from '@shared/services/scheduler.service';

let schedulerService: SchedulerService | null = null;

export function createApp(): Express {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors());

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Initialize and start cron jobs
  if (!schedulerService) {
    schedulerService = new SchedulerService();
    schedulerService.startSchedulers();
  }

  // Routes
  app.use('/api', walletRoutes);
  app.use('/api', interestRoutes);

  // Admin/Health endpoints
  app.get('/health', (req, res) => {
    const schedulerStatus = schedulerService?.getStatus();
    res.status(200).json({ 
      status: 'ok', 
      message: 'Server is healthy',
      scheduler: schedulerStatus
    });
  });

  // Admin endpoint to check scheduler status
  app.get('/admin/scheduler/status', (req, res) => {
    if (!schedulerService) {
      res.status(503).json({ error: 'Scheduler not initialized' });
      return;
    }
    
    const status = schedulerService.getStatus();
    res.status(200).json(status);
  });

 
  return app;
}

// Export scheduler service for potential external access
export function getSchedulerService(): SchedulerService | null {
  return schedulerService;
}