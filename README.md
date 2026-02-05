# Financial Services Assessment Project 

A comprehensive financial services application , implementing two core features:
1. **Idempotent Wallet** - A race-condition-safe transfer endpoint with idempotency keys 
2. **Interest Accumulator** - A precision-based daily interest calculator with 27.5% per annum rate

## 🏗️ Architecture

This project follows a **feature-based clean architecture** with clear separation of concerns:

```
src/
├── features/
│   ├── wallet/          # Idempotent Wallet Feature
│   │   ├── controller/  # HTTP controllers
│   │   ├── service/     # Business logic
│   │   ├── model/       # Database models
│   │   ├── dto/         # Data transfer objects
│   │   └── routes/      # Route definitions
│   └── interest/        # Interest Accumulator Feature
│       ├── controller/
│       ├── service/
│       ├── model/
│       ├── dto/
│       └── routes/
├── shared/              # Shared utilities
├── config/              # Configuration files
└── main.ts              # Application entry point
```

## ✨ Key Features

### 🔒 Idempotent Wallet System
- **Race Condition Prevention**: Database-level locking and transactions
- **Idempotency Keys**: Prevent duplicate transactions from client retries
- **PENDING State Tracking**: All transactions start in PENDING before completion
- **Atomic Operations**: Wallet updates and transaction logging in single DB transaction
- **Comprehensive Validation**: Input validation and business rule enforcement

### 💹 Interest Accumulator
- **Precision Mathematics**: Uses decimal.js to eliminate floating-point errors
- **27.5% Per Annum Rate**: Configurable daily interest calculation
- **Leap Year Support**: Accurate 365/366 day calculations
- **Batch Processing**: Process all accounts or individual account interest
- **Comprehensive Testing**: Unit tests covering edge cases and precision

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- PostgreSQL (v12+)
- npm or yarn

### 1. Installation
```bash
# Clone the repository
git clone <repository-url>
cd financial-services-assessment

# Install dependencies
npm install
```

### 2. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your database credentials
nano .env
```

### 3. Database Setup
```bash
# Create databases
createdb financial_services_dev
createdb financial_services_test

# The application will auto-sync models in development
```

### 4. Run the Application
```bash
# Development mode with auto-reload
npm run dev

# Production build and run
npm run build
npm start
```

The server will start on `http://localhost:3000`

## 📋 API Documentation

### Wallet Endpoints

#### Create Wallet
```http
POST /api/v1/wallets
Content-Type: application/json

{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "initialBalance": 50000.00,
  "currency": "NGN"
}
```

#### Get Wallet Balance
```http
GET /api/v1/wallets/{walletId}/balance
```

#### Transfer Funds (Idempotent)
```http
POST /api/v1/transfer
Content-Type: application/json
Idempotency-Key: unique-key-12345

{
  "fromWalletId": "123e4567-e89b-12d3-a456-426614174000",
  "toWalletId": "987fcdeb-51d2-43a1-b123-456789abcdef",
  "amount": 10000.50,
  "currency": "NGN",
  "reference": "Payment-001",
  "description": "Monthly subscription"
}
```

### Interest Endpoints

#### Create Account
```http
POST /api/v1/accounts
Content-Type: application/json

{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "accountNumber": "ACC-12345",
  "initialBalance": 500000.00,
  "currency": "NGN"
}
```

#### Calculate Interest (Single Account)
```http
POST /api/v1/accounts/{accountId}/calculate-interest
Content-Type: application/json

{
  "date": "2026-02-05"
}
```

#### Process Daily Interest (All Accounts)
```http
POST /api/v1/calculate-daily-interest
Content-Type: application/json

{
  "date": "2026-02-05"
}
```

### Response Format

All endpoints use standardized JSON responses via `express-json-responder`:

**Success Response:**
```json
{
  "success": true,
  "status": "success",
  "code": 200,
  "message": "Request successful",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "status": "error",
  "code": 400,
  "message": "Validation failed",
  "errors": {
    "field": "Field-specific error message"
  }
}
```

## 🧪 Testing

### Run All Tests
```bash
# Unit and integration tests
npm test

# Tests with coverage report
npm run test:coverage

# End-to-end tests
npm run test:e2e

# Watch mode for development
npm run test:watch
```

### Test Coverage
The project includes comprehensive tests for:
- **Unit Tests**: Service layer business logic
- **Edge Cases**: Leap years, precision calculations, race conditions
- **Error Handling**: Validation failures, insufficient funds, etc.

## 🔧 Key Technical Decisions

### 1. Database Choice: PostgreSQL
- **ACID Compliance**: Critical for financial transactions
- **Row-level Locking**: Prevents race conditions in transfers
- **JSONB Support**: Efficient storage of idempotency responses
- **Precision Decimals**: Native support for financial calculations

### 2. Decimal.js for Mathematics
- **Zero Floating-point Errors**: Critical for financial precision
- **Arbitrary Precision**: Handles large monetary values
- **Consistent Calculations**: Same results across different platforms

### 3. Idempotency Strategy
- **Header + Body Support**: Flexible key passing (header preferred)
- **24-hour TTL**: Balances storage efficiency with retry windows  
- **Response Caching**: Exact same response for duplicate requests
- **Cleanup Process**: Background removal of expired keys

### 4. Transaction Safety
- **Database Transactions**: All related operations in single transaction
- **PENDING State**: Transaction logging before wallet updates
- **Lock-then-Update**: Prevent concurrent modification race conditions
- **Rollback Support**: Automatic cleanup on any failure


## 🔄 Interest Calculation Logic

The interest calculation follows this precise formula:

```typescript
// Daily Interest = (Balance × Annual Rate) / Days in Year
const dailyRate = annualRate.dividedBy(daysInYear);
const interestAmount = balance.times(dailyRate);
const newBalance = balance.plus(interestAmount);
```

**Key Features:**
- **27.5% per annum** (0.275 decimal rate)
- **Leap year aware** (366 days in leap years, 365 otherwise)
- **Compound interest** (interest added to principal daily)
- **Precision guaranteed** using Decimal.js arithmetic

## 🚦 Health Monitoring

Access the health check endpoint:
```bash
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2026-02-04T10:30:00.000Z",
  "service": "Financial Services API",
  "version": "1.0.0"
}
```

## 📝 Environment Variables

```bash
# Application
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=financial_services_dev
DB_USERNAME=postgres
DB_PASSWORD=password

# Test Database
TEST_DB_NAME=financial_services_test
TEST_DB_HOST=localhost
TEST_DB_PORT=5432
TEST_DB_USERNAME=postgres
TEST_DB_PASSWORD=password

# Features
IDEMPOTENCY_TTL=86400
INTEREST_RATE_PER_ANNUM=0.275
```

## 🛡️ Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing
- **Input Validation**: Joi schema validation
- **SQL Injection Prevention**: Sequelize ORM parameterized queries
- **Error Sanitization**: No sensitive data in error responses

## 📊 Performance Considerations

- **Database Indexing**: Strategic indexes on frequently queried fields
- **Connection Pooling**: Configurable connection pool for PostgreSQL
- **Transaction Optimization**: Minimal transaction scope
- **Response Caching**: Idempotency key response caching

## 🏆 Production Readiness

This implementation includes:
- ✅ Comprehensive error handling
- ✅ Request validation and sanitization
- ✅ Database transaction safety
- ✅ Race condition prevention
- ✅ Mathematical precision
- ✅ Extensive test coverage
- ✅ Environment-specific configurations
- ✅ Graceful shutdown handling
- ✅ Security best practices
- ✅ API documentation

## 👨‍💻 Development

```bash
# Start development server with hot reload
npm run dev

# Run tests in watch mode
npm run test:watch

# Run linting
npm run lint
npm run lint:fix

# Build for production
npm run build
```


**Key Technologies**: Node.js, TypeScript, Express.js, PostgreSQL, Sequelize, Decimal.js, Jest