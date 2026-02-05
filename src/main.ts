// Configure module alias for path resolution (must be first)
import 'module-alias/register';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database';
import { errorHandler, notFoundHandler } from './shared/middleware/error-handler';
import walletRoutes from './features/wallet/routes/wallet.routes';
import interestRoutes from './features/interest/routes/interest.routes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Financial Services API',
    version: '1.0.0',
  });
});

// API routes
app.use('/api/v1', walletRoutes);
app.use('/api/v1', interestRoutes);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`💰 Wallet API: http://localhost:${PORT}/api/v1/wallets`);
      console.log(`💹 Interest API: http://localhost:${PORT}/api/v1/accounts`);
      console.log(`🔄 Transfer API: http://localhost:${PORT}/api/v1/transfer`);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('📝 Running in development mode');
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Received SIGINT. Graceful shutdown...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🔄 Received SIGTERM. Graceful shutdown...');
  process.exit(0);
});

// Start the server
startServer();

export default app;