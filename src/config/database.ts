import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import { initWalletModel } from '@features/wallet/model/wallet.model';
import { initTransactionModel } from '@features/wallet/model/transaction.model';
import { initIdempotencyModel } from '@features/wallet/model/idempotency.model';
import { initAccountModel } from '@features/interest/model/account.model';
import { initInterestCalculationModel } from '@features/interest/model/interest-calculation.model';

// Load environment variables first
dotenv.config();

const isDevelopment = process.env.NODE_ENV !== 'production';
const isTest = process.env.NODE_ENV === 'test';

// Database configuration with defaults
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || '5432',
  name: process.env.DB_NAME || 'financial_services_dev',
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
};

const testDbConfig = {
  host: process.env.TEST_DB_HOST || 'localhost',
  port: process.env.TEST_DB_PORT || '5432',
  name: process.env.TEST_DB_NAME || 'financial_services_test',
  username: process.env.TEST_DB_USERNAME || 'postgres',
  password: process.env.TEST_DB_PASSWORD || 'password'
};

const currentConfig = isTest ? testDbConfig : dbConfig;
const databaseUrl = `postgresql://${currentConfig.username}:${currentConfig.password}@${currentConfig.host}:${currentConfig.port}/${currentConfig.name}`;

export const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',
  logging: isDevelopment ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: true,
  },
});

// Initialize models
export const WalletModel = initWalletModel(sequelize);
export const TransactionModel = initTransactionModel(sequelize);
export const IdempotencyModel = initIdempotencyModel(sequelize);
export const AccountModel = initAccountModel(sequelize);
export const InterestCalculationModel = initInterestCalculationModel(sequelize);

// Define associations
WalletModel.hasMany(TransactionModel, { foreignKey: 'walletId', as: 'transactions' });
TransactionModel.belongsTo(WalletModel, { foreignKey: 'walletId', as: 'wallet' });

AccountModel.hasMany(InterestCalculationModel, { foreignKey: 'accountId', as: 'interestCalculations' });
InterestCalculationModel.belongsTo(AccountModel, { foreignKey: 'accountId', as: 'account' });

export const connectDatabase = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    if (isDevelopment) {
      // Sync models in development 
      await sequelize.sync({ alter: true });
      console.log('Database models synchronized.');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
};

export const closeDatabaseConnection = async (): Promise<void> => {
  try {
    await sequelize.close();
    console.log('Database connection closed.');
  } catch (error) {
    console.error('Error closing database connection:', error);
    throw error;
  }
};