import 'reflect-metadata';
import { Sequelize } from 'sequelize';

let sequelize: Sequelize;

beforeAll(async () => {
  // Setup test database connection
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
  });

  // Test database connection
  await sequelize.authenticate();
  console.log('E2E Test database connection established.');
});

afterAll(async () => {
  // Close database connection
  if (sequelize) {
    await sequelize.close();
    console.log('E2E Test database connection closed.');
  }
});

export { sequelize };