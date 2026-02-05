import cron from 'node-cron';
import { InterestService } from '@features/interest/service/interest.service';

export class SchedulerService {
  private interestService: InterestService;
  private isProcessingInterest: boolean = false;

  constructor() {
    this.interestService = new InterestService();
  }

  startSchedulers(): void {
    // Run daily interest calculation at 2:00 AM every day
    cron.schedule('0 2 * * *', async () => {
      if (this.isProcessingInterest) {
        console.log('⏳ Previous interest calculation still running, skipping...');
        return;
      }

      this.isProcessingInterest = true;
      const startTime = new Date();
      
      try {
        console.log('🏦 Starting daily interest processing...', startTime.toISOString());
        
        const result = await this.interestService.processDailyInterest({});
        const endTime = new Date();
        const duration = (endTime.getTime() - startTime.getTime()) / 1000;
        
        console.log(`✅ Daily interest processing completed successfully`);
        console.log(`📊 Accounts processed: ${result.accountsProcessed}`);
        console.log(`💰 Total interest calculated: ₦${result.totalInterestCalculated.toFixed(2)}`);
        console.log(`⏱️  Duration: ${duration} seconds`);
        
      } catch (error) {
        const endTime = new Date();
        const duration = (endTime.getTime() - startTime.getTime()) / 1000;
        
        console.error('❌ Daily interest processing failed:', error);
        console.error(`⏱️  Failed after: ${duration} seconds`);
        
        // In production, this would send alerts to monitoring systems
        await this.handleProcessingError(error);
        
      } finally {
        this.isProcessingInterest = false;
      }
    }, {
      timezone: "Africa/Lagos" // Nigerian timezone
    });

    // Optional: Add a health check cron job that runs every hour in development
    if (process.env.NODE_ENV === 'development') {
      cron.schedule('0 * * * *', () => {
        console.log('💗 Scheduler heartbeat:', new Date().toISOString());
      }, {
        timezone: "Africa/Lagos"
      });
    }

    console.log('📅 Cron jobs started successfully');
    console.log('⏰ Daily interest calculation scheduled for 2:00 AM WAT');
    
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Development mode: Heartbeat enabled every hour');
    }
  }

  stopSchedulers(): void {
    // Note: node-cron doesn't have destroyAll, but tasks will stop when process ends
    console.log('🛑 Stopping cron jobs (will stop when process ends)');
  }

  // Method for manual testing - runs interest calculation immediately
  async runInterestProcessingNow(): Promise<any> {
    if (this.isProcessingInterest) {
      throw new Error('Interest processing is already running');
    }

    console.log('🔧 Manual interest processing triggered');
    
    this.isProcessingInterest = true;
    try {
      const result = await this.interestService.processDailyInterest({});
      console.log(`✅ Manual processing completed: ${result.accountsProcessed} accounts processed`);
      return result;
    } finally {
      this.isProcessingInterest = false;
    }
  }

  private async handleProcessingError(error: any): Promise<void> {
    // In production, implement proper error handling:
    // - Send alerts to Slack/Email
    // - Log to monitoring systems (New Relic, DataDog)
    // - Store error in database for analysis
    
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
    
    // TODO: Implement actual alerting system
    // await this.sendAlert('Daily Interest Processing Failed', error);
  }

  // Get scheduler status
  getStatus(): { isRunning: boolean; isProcessing: boolean; nextRun: string } {
    const nextRun = this.getNextScheduledRun();
    
    return {
      isRunning: true, // Cron is always running once started
      isProcessing: this.isProcessingInterest,
      nextRun: nextRun
    };
  }

  private getNextScheduledRun(): string {
    // Calculate next 2:00 AM in Nigerian timezone
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    tomorrow.setHours(2, 0, 0, 0);
    
    return tomorrow.toISOString();
  }
}