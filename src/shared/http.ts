/**
 * HTTP utilities for standardized API responses
 * 
 * This module provides helper functions for creating consistent HTTP responses
 * across all Lambda handlers, including success and error responses.
 */

import { ApiResponse, ErrorResponse } from './types';

/**
 * Default CORS headers for all API responses
 */
const DEFAULT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

/**
 * Creates a successful HTTP response with the provided data
 * 
 * @template T - The type of the response data
 * @param data - The data to include in the response body
 * @param statusCode - The HTTP status code (default: 200)
 * @returns A standardized API response with status 200 and JSON body
 * 
 * @example
 * ```typescript
 * const response = successResponse({ userId: '123', name: 'John' });
 * // Returns: { statusCode: 200, body: '{"userId":"123","name":"John"}', headers: {...} }
 * ```
 */
export function successResponse<T>(data: T, statusCode: number = 200): ApiResponse<T> {
  return {
    statusCode,
    body: JSON.stringify(data),
    headers: DEFAULT_HEADERS,
  };
}

/**
 * Creates an error HTTP response with the provided error details
 * 
 * @param statusCode - The HTTP status code (e.g., 400, 401, 404, 409, 500)
 * @param message - A human-readable error message
 * @param code - An error code for programmatic error handling (optional)
 * @param details - Additional error context (optional)
 * @returns A standardized API error response
 * 
 * @example
 * ```typescript
 * const response = errorResponse(400, 'Invalid input', 'VALIDATION_ERROR');
 * // Returns: { statusCode: 400, body: '{"error":{"code":"VALIDATION_ERROR","message":"Invalid input"}}', headers: {...} }
 * ```
 */
export function errorResponse(
  statusCode: number,
  message: string,
  code?: string,
  details?: unknown
): ApiResponse<never> {
  const errorBody: ErrorResponse = {
    error: {
      code: code || getDefaultErrorCode(statusCode),
      message,
      ...(details !== undefined && { details }),
    },
  };

  return {
    statusCode,
    body: JSON.stringify(errorBody),
    headers: DEFAULT_HEADERS,
  };
}

/**
 * Maps HTTP status codes to default error codes
 * 
 * @param statusCode - The HTTP status code
 * @returns A default error code string
 */
function getDefaultErrorCode(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 500:
      return 'INTERNAL_SERVER_ERROR';
    default:
      return 'ERROR';
  }
}
