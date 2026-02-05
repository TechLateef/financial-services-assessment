import { DataTypes, Model, Sequelize } from 'sequelize';

export interface AccountAttributes {
  id: string;
  userId: string;
  accountNumber: string;
  balance: number;
  currency: string;
  interestRate: number;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AccountCreationAttributes extends Omit<AccountAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class AccountModel extends Model<AccountAttributes, AccountCreationAttributes> implements AccountAttributes {
  public id!: string;
  public userId!: string;
  public accountNumber!: string;
  public balance!: number;
  public currency!: string;
  public interestRate!: number;
  public status!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initAccountModel = (sequelize: Sequelize) => {
  AccountModel.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
      },
      accountNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: 'account_number',
      },
      balance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
      },
      interestRate: {
        type: DataTypes.DECIMAL(5, 4),
        allowNull: false,
        defaultValue: 0.275, // 27.5%
        field: 'interest_rate',
      },
      status: {
        type: DataTypes.ENUM('ACTIVE', 'SUSPENDED', 'CLOSED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
    },
    {
      sequelize,
      tableName: 'accounts',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['user_id'],
        },
        {
          fields: ['account_number'],
          unique: true,
        },
        {
          fields: ['status'],
        },
      ],
    }
  );

  return AccountModel;
};