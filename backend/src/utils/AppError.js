// An error we expect and want to show to the client with a specific status code.
// Anything that is NOT an AppError is treated as an unexpected 500.
export class AppError extends Error {
  constructor(statusCode, message, { code = 'ERROR', details } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
