import { DataTypes, Model, Sequelize } from 'sequelize';

export interface WalletAttributes {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WalletCreationAttributes extends Omit<WalletAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class WalletModel extends Model<WalletAttributes, WalletCreationAttributes> implements WalletAttributes {
  public id!: string;
  public userId!: string;
  public balance!: number;
  public currency!: string;
  public status!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initWalletModel = (sequelize: Sequelize) => {
  WalletModel.init(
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
      balance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('ACTIVE', 'SUSPENDED', 'CLOSED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
    },
    {
      sequelize,
      tableName: 'wallets',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['user_id', 'currency'],
          unique: true,
        },
        {
          fields: ['user_id'],
        },
      ],
    }
  );

  return WalletModel;
};