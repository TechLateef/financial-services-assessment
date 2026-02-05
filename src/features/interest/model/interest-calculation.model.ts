import { DataTypes, Model, Sequelize } from 'sequelize';

export interface InterestCalculationAttributes {
  id: string;
  accountId: string;
  calculationDate: Date;
  previousBalance: number;
  interestAmount: number;
  newBalance: number;
  interestRate: number;
  daysInYear: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InterestCalculationCreationAttributes extends Omit<InterestCalculationAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class InterestCalculationModel extends Model<InterestCalculationAttributes, InterestCalculationCreationAttributes> implements InterestCalculationAttributes {
  public id!: string;
  public accountId!: string;
  public calculationDate!: Date;
  public previousBalance!: number;
  public interestAmount!: number;
  public newBalance!: number;
  public interestRate!: number;
  public daysInYear!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initInterestCalculationModel = (sequelize: Sequelize) => {
  InterestCalculationModel.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      accountId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'account_id',
        references: {
          model: 'accounts',
          key: 'id',
        },
      },
      calculationDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: 'calculation_date',
      },
      previousBalance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        field: 'previous_balance',
      },
      interestAmount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        field: 'interest_amount',
      },
      newBalance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        field: 'new_balance',
      },
      interestRate: {
        type: DataTypes.DECIMAL(5, 4),
        allowNull: false,
        field: 'interest_rate',
      },
      daysInYear: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'days_in_year',
      },
    },
    {
      sequelize,
      tableName: 'interest_calculations',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['account_id', 'calculation_date'],
          unique: true,
        },
        {
          fields: ['calculation_date'],
        },
        {
          fields: ['account_id'],
        },
      ],
    }
  );

  return InterestCalculationModel;
};