import { DataTypes, Model, Sequelize } from 'sequelize';

export interface TransactionAttributes {
  id: string;
  walletId: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  reference?: string;
  description?: string;
  relatedTransactionId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransactionCreationAttributes extends Omit<TransactionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class TransactionModel extends Model<TransactionAttributes, TransactionCreationAttributes> implements TransactionAttributes {
  public id!: string;
  public walletId!: string;
  public type!: string;
  public amount!: number;
  public currency!: string;
  public status!: string;
  public reference?: string;
  public description?: string;
  public relatedTransactionId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initTransactionModel = (sequelize: Sequelize) => {
  TransactionModel.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      walletId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'wallet_id',
        references: {
          model: 'wallets',
          key: 'id',
        },
      },
      type: {
        type: DataTypes.ENUM('CREDIT', 'DEBIT', 'TRANSFER_IN', 'TRANSFER_OUT'),
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      reference: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      relatedTransactionId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'related_transaction_id',
      },
    },
    {
      sequelize,
      tableName: 'transactions',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['wallet_id'],
        },
        {
          fields: ['status'],
        },
        {
          fields: ['reference'],
        },
        {
          fields: ['created_at'],
        },
      ],
    }
  );

  return TransactionModel;
};