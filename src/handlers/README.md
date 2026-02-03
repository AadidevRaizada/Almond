# Lambda Handlers

This directory contains Lambda function handlers for API Gateway endpoints.

## Handler Structure

Each handler is a thin orchestration layer that:
1. Validates and extracts authentication
2. Parses and validates request input
3. Invokes domain service methods
4. Maps results to HTTP responses
5. Handles errors consistently

## Handlers

- `users/` - User profile endpoints
- `zones/` - Zone management endpoints
- `venues/` - Venue recommendation endpoints
- `events/` - Event interest endpoints
- `feedback/` - Feedback submission endpoints
- `feed/` - Feed aggregation endpoints
