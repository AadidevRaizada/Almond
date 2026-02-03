# Tests

This directory contains all test files for the Almond backend.

## Test Structure

- `unit/` - Unit tests for specific examples and edge cases
  - `domains/` - Domain service and repository tests
  - `shared/` - Shared utility tests
  - `handlers/` - Lambda handler tests
- `properties/` - Property-based tests using fast-check

## Testing Strategy

The project uses a dual testing approach:
- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs (100+ iterations)

Both approaches are complementary and necessary for comprehensive coverage.
