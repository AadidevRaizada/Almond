# Domains

This directory contains domain-specific business logic organized by bounded contexts.

## Domain Structure

Each domain follows a consistent structure:
- `models.ts` - Domain entities and value objects
- `repository.ts` - Repository interface for data access
- `repository.impl.ts` - Repository implementation (DynamoDB)
- `service.ts` - Service interface for business logic
- `service.impl.ts` - Service implementation

## Domains

- `users/` - User profile management
- `zones/` - Social zone creation and coordination
- `venues/` - Verified venue storage and recommendations
- `events/` - External event storage and user interests
- `feedback/` - Zone feedback submission
- `feed/` - Unified feed aggregation
