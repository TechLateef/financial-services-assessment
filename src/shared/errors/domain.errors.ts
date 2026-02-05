export abstract class BaseError extends Error {
  abstract readonly name: string;
  abstract readonly statusCode: number;

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, BaseError.prototype);
  }
}

export class DomainError extends BaseError {
  readonly name = 'DomainError';
  readonly statusCode = 400;
}

export class ValidationError extends BaseError {
  readonly name = 'ValidationError';
  readonly statusCode = 400;
}

export class NotFoundError extends BaseError {
  readonly name = 'NotFoundError';
  readonly statusCode = 404;
}