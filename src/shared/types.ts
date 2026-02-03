/**
 * Common types used across the application
 */

/**
 * Standard API response wrapper
 * The body is stringified JSON, but T represents the data type before serialization
 */
export interface ApiResponse<T> {
  statusCode: number;
  body: string;
  headers: Record<string, string>;
  data?: T; // Optional field to hold typed data for internal use
}

/**
 * Standard error response structure
 */
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * User context extracted from JWT token
 */
export interface UserContext {
  userId: string;
  firstName: string;
  trustScore: number;
}
