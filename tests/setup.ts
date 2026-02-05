import 'reflect-metadata';

// Global test setup
beforeAll(() => {
  console.log('Setting up tests...');
});

afterAll(() => {
  console.log('Cleaning up tests...');
});

// Extend Jest matchers if needed
expect.extend({
  // Custom matchers can be added here
});

// Mock console methods in test environment
global.console = {
  ...console,
  // Uncomment to silence console logs during tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};