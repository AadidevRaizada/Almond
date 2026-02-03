/**
 * Unit tests for HTTP utilities
 */

import { successResponse, errorResponse } from '../../../src/shared/http';
import { ErrorResponse } from '../../../src/shared/types';

describe('HTTP Utilities', () => {
  describe('successResponse', () => {
    it('should create a success response with status 200 by default', () => {
      const data = { userId: '123', name: 'John' };
      const response = successResponse(data);

      expect(response.statusCode).toBe(200);
      expect(response.headers['Content-Type']).toBe('application/json');
      expect(response.headers['Access-Control-Allow-Origin']).toBe('*');
      
      const parsedBody = JSON.parse(response.body) as typeof data;
      expect(parsedBody).toEqual(data);
    });

    it('should create a success response with custom status code', () => {
      const data = { message: 'Created' };
      const response = successResponse(data, 201);

      expect(response.statusCode).toBe(201);
      
      const parsedBody = JSON.parse(response.body) as typeof data;
      expect(parsedBody).toEqual(data);
    });

    it('should handle empty object data', () => {
      const data = {};
      const response = successResponse(data);

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body) as typeof data).toEqual({});
    });

    it('should handle array data', () => {
      const data = [{ id: 1 }, { id: 2 }];
      const response = successResponse(data);

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body) as typeof data).toEqual(data);
    });

    it('should handle null data', () => {
      const response = successResponse(null);

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body) as null).toBeNull();
    });

    it('should include CORS headers', () => {
      const response = successResponse({ test: true });

      expect(response.headers['Access-Control-Allow-Origin']).toBe('*');
      expect(response.headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization');
      expect(response.headers['Access-Control-Allow-Methods']).toBe('GET,POST,PUT,DELETE,OPTIONS');
    });
  });

  describe('errorResponse', () => {
    it('should create an error response with provided status code and message', () => {
      const response = errorResponse(400, 'Invalid input');

      expect(response.statusCode).toBe(400);
      
      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.message).toBe('Invalid input');
      expect(parsedBody.error.code).toBe('BAD_REQUEST');
    });

    it('should use custom error code when provided', () => {
      const response = errorResponse(400, 'Invalid input', 'VALIDATION_ERROR');

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.code).toBe('VALIDATION_ERROR');
      expect(parsedBody.error.message).toBe('Invalid input');
    });

    it('should include details when provided', () => {
      const details = { field: 'email', reason: 'invalid format' };
      const response = errorResponse(400, 'Validation failed', 'VALIDATION_ERROR', details);

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.details).toEqual(details);
    });

    it('should not include details field when not provided', () => {
      const response = errorResponse(400, 'Bad request');

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error).not.toHaveProperty('details');
    });

    it('should map 401 to UNAUTHORIZED', () => {
      const response = errorResponse(401, 'Not authenticated');

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.code).toBe('UNAUTHORIZED');
    });

    it('should map 404 to NOT_FOUND', () => {
      const response = errorResponse(404, 'Resource not found');

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.code).toBe('NOT_FOUND');
    });

    it('should map 409 to CONFLICT', () => {
      const response = errorResponse(409, 'Duplicate entry');

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.code).toBe('CONFLICT');
    });

    it('should map 500 to INTERNAL_SERVER_ERROR', () => {
      const response = errorResponse(500, 'Server error');

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.code).toBe('INTERNAL_SERVER_ERROR');
    });

    it('should use ERROR for unmapped status codes', () => {
      const response = errorResponse(418, "I'm a teapot");

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      expect(parsedBody.error.code).toBe('ERROR');
    });

    it('should include CORS headers', () => {
      const response = errorResponse(400, 'Bad request');

      expect(response.headers['Access-Control-Allow-Origin']).toBe('*');
      expect(response.headers['Content-Type']).toBe('application/json');
    });
  });

  describe('Error response format', () => {
    it('should follow the standard error response structure', () => {
      const response = errorResponse(400, 'Test error', 'TEST_CODE', { extra: 'info' });

      const parsedBody = JSON.parse(response.body) as ErrorResponse;
      
      expect(parsedBody).toHaveProperty('error');
      expect(parsedBody.error).toHaveProperty('code');
      expect(parsedBody.error).toHaveProperty('message');
      expect(parsedBody.error).toHaveProperty('details');
      
      expect(typeof parsedBody.error.code).toBe('string');
      expect(typeof parsedBody.error.message).toBe('string');
    });
  });
});
