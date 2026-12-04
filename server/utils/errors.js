/**
 * AppError — operational error that the error middleware can safely expose.
 * AIError — any failure in the OpenAI pipeline (missing key, upstream error, bad model output).
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export class AIError extends AppError {}