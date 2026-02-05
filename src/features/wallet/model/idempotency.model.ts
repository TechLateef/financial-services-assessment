import { DataTypes, Model, Sequelize } from 'sequelize';

export interface IdempotencyAttributes {
  id: string;
  key: string;
  response: any;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IdempotencyCreationAttributes extends Omit<IdempotencyAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class IdempotencyModel extends Model<IdempotencyAttributes, IdempotencyCreationAttributes> implements IdempotencyAttributes {
  public id!: string;
  public key!: string;
  public response!: any;
  public expiresAt!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initIdempotencyModel = (sequelize: Sequelize) => {
  IdempotencyModel.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      response: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'expires_at',
      },
    },
    {
      sequelize,
      tableName: 'idempotency_keys',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['key'],
          unique: true,
        },
        {
          fields: ['expires_at'],
        },
      ],
    }
  );

  return IdempotencyModel;
};