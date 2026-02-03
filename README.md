# Almond Backend

A serverless MVP backend for social zone coordination using AWS infrastructure.

## Overview

Almond is a backend system that enables users to create and join small social gatherings (zones) in verified venues, discover external events, and receive personalized recommendations through a unified feed. Built with AWS Serverless architecture using API Gateway, Lambda, DynamoDB, and Cognito.

## Architecture

- **API Gateway**: HTTP routing and request handling
- **Lambda**: Serverless compute (one function per handler)
- **DynamoDB**: NoSQL data persistence with city-based partitioning
- **Cognito**: User authentication and JWT token management
- **AWS CDK**: Infrastructure as code

<img width="1286" height="698" alt="image" src="https://github.com/user-attachments/assets/cf5b824b-3735-4495-b85f-94153b49b241" />

## Project Structure

```
almond-backend/
├── infrastructure/          # AWS CDK infrastructure code
│   ├── bin/                # CDK app entry point
│   └── lib/                # CDK stack definitions
├── src/
│   ├── shared/             # Shared utilities and types
│   ├── domains/            # Domain-specific business logic
│   │   ├── users/          # User profile management
│   │   ├── zones/          # Social zone coordination
│   │   ├── venues/         # Venue recommendations
│   │   ├── events/         # External event interests
│   │   ├── feedback/       # Zone feedback
│   │   └── feed/           # Unified feed aggregation
│   └── handlers/           # Lambda function handlers
├── scripts/                # Setup and deployment scripts
├── tests/
│   ├── unit/               # Unit tests
│   └── properties/         # Property-based tests
├── package.json
├── tsconfig.json
├── jest.config.js
└── .eslintrc.js
```

## Technology Stack

- **TypeScript** (strict mode, no 'any' types)
- **AWS CDK** for infrastructure as code
- **Jest** for unit testing
- **fast-check** for property-based testing
- **AWS SDK v3** for AWS service interactions

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate credentials
- AWS CDK CLI (`npm install -g aws-cdk`)

### Installation

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run tests
npm test

# Run linter
npm run lint
```

### Local Development

```bash
# Set up local environment
./scripts/setup-local.sh

# Run unit tests only
npm run test:unit

# Run property tests only
npm run test:properties

# Run tests with coverage
npm run test:coverage
```

### Deployment

```bash
# Deploy to AWS
npm run deploy

# Or use the deployment script
./scripts/deploy.sh
```

## Testing Strategy

The project uses a dual testing approach:

- **Unit Tests**: Verify specific examples, edge cases, and error conditions
- **Property-Based Tests**: Verify universal properties across all inputs (100+ iterations using fast-check)

Both approaches are complementary and necessary for comprehensive coverage.

## Domain-Driven Architecture

Each domain follows a layered architecture:

1. **Handler Layer**: Thin orchestration, request/response mapping
2. **Service Layer**: Pure business logic, no side effects
3. **Repository Layer**: Data access abstraction
4. **Model Layer**: Domain entities and value objects

## Code Quality

- TypeScript strict mode enabled
- No 'any' types allowed (enforced by ESLint)
- 80% code coverage threshold
- All code must pass linting before deployment

## API Endpoints

- `POST /users/profile` - Create user profile
- `GET /users/me` - Get current user profile
- `POST /zones` - Create social zone
- `GET /zones` - List zones by city
- `POST /zones/{zoneId}/join` - Join a zone
- `POST /zones/{zoneId}/accept` - Accept zone invitation
- `GET /feed` - Get unified feed
- `POST /events/{eventId}/interest` - Express interest in event
- `GET /venues/recommended` - Get recommended venues
- `POST /zones/{zoneId}/feedback` - Submit zone feedback

## License

MIT
