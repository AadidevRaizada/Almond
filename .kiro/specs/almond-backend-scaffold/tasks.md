# Implementation Plan: Almond Backend Scaffold

## Overview

This implementation plan scaffolds a production-grade serverless backend using AWS CDK, TypeScript, and domain-driven architecture. The focus is on creating the foundational structure, interfaces, and core domain logic with strict typing and testability. Each task builds incrementally, ensuring integration at every step.

## Tasks

- [x] 1. Initialize project structure and configuration
  - Create monorepo directory structure (infrastructure/, src/shared/, src/domains/, src/handlers/, scripts/, tests/)
  - Initialize package.json with TypeScript, AWS CDK, Jest, fast-check dependencies
  - Configure TypeScript with strict mode (tsconfig.json with noImplicitAny, strictNullChecks)
  - Configure Jest for unit and property-based testing
  - Set up ESLint with strict rules (no 'any' usage)
  - Create .gitignore for node_modules, cdk.out, dist
  - _Requirements: 11.1, 11.2, 11.5, 13.1-13.6_

- [ ] 2. Implement shared utilities and types
  - [x] 2.1 Create HTTP utilities (src/shared/http.ts)
    - Implement ApiResponse interface
    - Implement successResponse and errorResponse functions
    - Define standard error response format
    - _Requirements: 1.4, Error Handling_
  
  - [x] 2.2 Create validation utilities (src/shared/validation.ts)
    - Implement validateRequired function
    - Implement validateRange function
    - Implement validateEnum function
    - Implement ValidationResult interface
    - _Requirements: 2.6, 11.3_
  
  - [ ] 2.3 Create auth middleware (src/shared/auth.ts)
    - Define UserContext interface (userId, firstName, trustScore)
    - Define AuthMiddleware interface
    - Implement JWT token validation with Cognito
    - Implement user context extraction (only userId, firstName, trustScore)
    - _Requirements: 1.3, 7.2, 7.3, 7.4_
  
  - [ ]* 2.4 Write property test for auth context extraction
    - **Property 20: Auth context extraction**
    - **Validates: Requirements 7.3, 7.4**
  
  - [ ] 2.5 Create configuration module (src/shared/config.ts)
    - Define environment variable loading
    - Define table names, Cognito pool ID, region
    - _Requirements: 9.1_

- [ ] 3. Define domain models and interfaces
  - [ ] 3.1 Create Zones domain models (src/domains/zones/models.ts)
    - Define ZoneType, ZoneStatus enums
    - Define ZoneParticipant interface
    - Define SocialZone interface with all fields
    - Add JSDoc comments documenting invariants
    - _Requirements: 2.1, 11.3_
  
  - [ ] 3.2 Create Zones repository interface (src/domains/zones/repository.ts)
    - Define ZonesRepository interface with all methods
    - Document method contracts in JSDoc
    - _Requirements: 10.3, 11.3_
  
  - [ ] 3.3 Create Zones service interface (src/domains/zones/service.ts)
    - Define CreateZoneInput, JoinZoneInput, AcceptZoneInput interfaces
    - Define ZonesService interface
    - _Requirements: 10.2, 11.3_
  
  - [ ] 3.4 Create Users domain models and interfaces (src/domains/users/)
    - Define UserProfile and PublicUserProfile interfaces
    - Define UsersRepository interface
    - Define CreateProfileInput interface
    - Define UsersService interface
    - _Requirements: 1.1, 1.2, 11.3_
  
  - [ ] 3.5 Create Venues domain models and interfaces (src/domains/venues/)
    - Define VerifiedVenue interface
    - Define VenuesRepository interface
    - Define VenuesService interface
    - _Requirements: 3.1, 3.2, 11.3_
  
  - [ ] 3.6 Create Events domain models and interfaces (src/domains/events/)
    - Define ExternalEvent and UserEventInterest interfaces
    - Define EventsRepository interface
    - Define ExpressInterestInput interface
    - Define EventsService interface
    - _Requirements: 5.1, 5.3, 11.3_
  
  - [ ] 3.7 Create Feedback domain models and interfaces (src/domains/feedback/)
    - Define ZoneFeedback interface
    - Define FeedbackRepository interface
    - Define SubmitFeedbackInput interface
    - Define FeedbackService interface
    - _Requirements: 6.1, 6.2, 11.3_
  
  - [ ] 3.8 Create Feed domain models and interfaces (src/domains/feed/)
    - Define FeedItem interface
    - Define FeedService interface
    - _Requirements: 4.1, 11.3_

- [ ] 4. Implement Zones domain logic
  - [ ] 4.1 Implement Zones repository (src/domains/zones/repository.impl.ts)
    - Implement DynamoDB operations for all ZonesRepository methods
    - Use city as partition key, zoneId as sort key
    - Handle conditional writes for duplicate prevention
    - _Requirements: 2.1-2.8, 8.1_
  
  - [ ] 4.2 Implement Zones service (src/domains/zones/service.impl.ts)
    - Implement createZone with validation (maxParticipants 2-4)
    - Implement joinZone with duplicate check
    - Implement acceptZone with precondition checks and venue assignment logic
    - Implement listZones
    - Throw typed errors for business rule violations
    - _Requirements: 2.1-2.8, 10.2_
  
  - [ ]* 4.3 Write property test for maxParticipants validation
    - **Property 5: MaxParticipants bounds enforcement**
    - **Validates: Requirements 2.6**
  
  - [ ]* 4.4 Write property test for participant count limit
    - **Property 6: Participant count never exceeds maximum**
    - **Validates: Requirements 12.3**
  
  - [ ]* 4.5 Write property test for venue assignment condition
    - **Property 4: Venue assignment if and only if all accepted**
    - **Validates: Requirements 2.4, 2.5, 12.4**
  
  - [ ]* 4.6 Write property test for duplicate join prevention
    - **Property 7: Duplicate join prevention**
    - **Validates: Requirements 2.7**
  
  - [ ]* 4.7 Write property test for accept precondition
    - **Property 8: Accept requires prior join**
    - **Validates: Requirements 2.8**
  
  - [ ]* 4.8 Write property test for accept idempotence
    - **Property 9: Accept idempotence**
    - **Validates: Requirements 12.5**
  
  - [ ]* 4.9 Write unit tests for Zones service
    - Test zone creation with valid inputs
    - Test join flow with edge cases
    - Test accept flow with all participants accepting
    - Test error conditions (duplicate join, accept without join)
    - _Requirements: 2.1-2.8_

- [ ] 5. Implement Users domain logic
  - [ ] 5.1 Implement Users repository (src/domains/users/repository.impl.ts)
    - Implement DynamoDB operations for profile CRUD
    - Use userId as partition key
    - _Requirements: 1.1, 1.2_
  
  - [ ] 5.2 Implement Users service (src/domains/users/service.impl.ts)
    - Implement createProfile with initial trustScore
    - Implement getProfile returning only public fields
    - _Requirements: 1.1, 1.2, 10.2_
  
  - [ ]* 5.3 Write property test for profile storage completeness
    - **Property 10: Profile storage completeness**
    - **Validates: Requirements 1.1**
  
  - [ ]* 5.4 Write property test for profile response privacy
    - **Property 11: Profile response privacy**
    - **Validates: Requirements 1.2**
  
  - [ ]* 5.5 Write unit tests for Users service
    - Test profile creation
    - Test profile retrieval
    - Test privacy (only public fields returned)
    - _Requirements: 1.1, 1.2_

- [ ] 6. Implement Venues domain logic
  - [ ] 6.1 Implement Venues repository (src/domains/venues/repository.impl.ts)
    - Implement DynamoDB operations for venue storage and retrieval
    - Use city as partition key, venueId as sort key
    - Implement filtering for verified venues
    - _Requirements: 3.1, 3.2, 8.3_
  
  - [ ] 6.2 Implement Venues service (src/domains/venues/service.impl.ts)
    - Implement getRecommendedVenues with city and verified filtering
    - _Requirements: 3.1, 10.2_
  
  - [ ]* 6.3 Write property test for venue recommendations filtering
    - **Property 12: Venue recommendations filtering**
    - **Validates: Requirements 3.1**
  
  - [ ]* 6.4 Write property test for venue storage completeness
    - **Property 13: Venue storage completeness**
    - **Validates: Requirements 3.2**
  
  - [ ]* 6.5 Write unit tests for Venues service
    - Test venue recommendations with mixed verified/unverified venues
    - Test city filtering
    - _Requirements: 3.1, 3.2_

- [ ] 7. Implement Events domain logic
  - [ ] 7.1 Implement Events repository (src/domains/events/repository.impl.ts)
    - Implement DynamoDB operations for events (PK=city, SK=eventId)
    - Implement DynamoDB operations for interests (PK=userId, SK=eventId)
    - Implement duplicate check for interests
    - _Requirements: 5.1, 5.3, 8.2, 8.4_
  
  - [ ] 7.2 Implement Events service (src/domains/events/service.impl.ts)
    - Implement expressInterest with duplicate prevention
    - Throw error if interest already exists
    - _Requirements: 5.1, 5.3, 10.2_
  
  - [ ]* 7.3 Write property test for interest recording
    - **Property 15: Interest recording**
    - **Validates: Requirements 5.1**
  
  - [ ]* 7.4 Write property test for duplicate interest prevention
    - **Property 16: Duplicate interest prevention**
    - **Validates: Requirements 5.3**
  
  - [ ]* 7.5 Write unit tests for Events service
    - Test interest expression
    - Test duplicate interest rejection
    - _Requirements: 5.1, 5.3_

- [ ] 8. Implement Feedback domain logic
  - [ ] 8.1 Implement Feedback repository (src/domains/feedback/repository.impl.ts)
    - Implement DynamoDB operations for feedback (PK=zoneId, SK=userId)
    - Implement duplicate check for feedback
    - _Requirements: 6.1, 6.2, 8.5_
  
  - [ ] 8.2 Implement Feedback service (src/domains/feedback/service.impl.ts)
    - Implement submitFeedback with duplicate prevention
    - Throw error if feedback already exists
    - _Requirements: 6.1, 6.2, 10.2_
  
  - [ ]* 8.3 Write property test for feedback storage completeness
    - **Property 17: Feedback storage completeness**
    - **Validates: Requirements 6.1**
  
  - [ ]* 8.4 Write property test for feedback uniqueness
    - **Property 18: Feedback uniqueness**
    - **Validates: Requirements 6.2, 6.3, 12.6**
  
  - [ ]* 8.5 Write unit tests for Feedback service
    - Test feedback submission
    - Test duplicate feedback rejection
    - _Requirements: 6.1, 6.2_

- [ ] 9. Implement Feed domain logic
  - [ ] 9.1 Implement Feed service (src/domains/feed/service.impl.ts)
    - Implement getFeed aggregating zones, events, and venues
    - Query all three repositories by city
    - Map results to FeedItem format
    - _Requirements: 4.1, 10.2_
  
  - [ ]* 9.2 Write property test for feed aggregation completeness
    - **Property 14: Feed aggregation completeness**
    - **Validates: Requirements 4.1**
  
  - [ ]* 9.3 Write unit tests for Feed service
    - Test feed with data from all sources
    - Test feed with empty sources
    - _Requirements: 4.1_

- [ ] 10. Checkpoint - Ensure all domain logic tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Implement Lambda handlers
  - [ ] 11.1 Implement Users handlers (src/handlers/users/)
    - Implement POST /users/profile handler
    - Implement GET /users/me handler
    - Use auth middleware for token validation
    - Parse and validate request bodies
    - Call Users service methods
    - Map results to HTTP responses
    - Handle errors with appropriate status codes
    - _Requirements: 1.1-1.4, 10.4, 14.1, 14.2_
  
  - [ ] 11.2 Implement Zones handlers (src/handlers/zones/)
    - Implement POST /zones handler
    - Implement GET /zones handler
    - Implement POST /zones/{zoneId}/join handler
    - Implement POST /zones/{zoneId}/accept handler
    - Use auth middleware for all endpoints
    - Validate inputs (maxParticipants, city, zoneId)
    - Call Zones service methods
    - Map results to HTTP responses
    - _Requirements: 2.1-2.8, 10.4, 14.3-14.6_
  
  - [ ] 11.3 Implement Venues handler (src/handlers/venues/)
    - Implement GET /venues/recommended handler
    - Use auth middleware
    - Extract city from query parameters
    - Call Venues service
    - _Requirements: 3.1, 10.4, 14.9_
  
  - [ ] 11.4 Implement Events handler (src/handlers/events/)
    - Implement POST /events/{eventId}/interest handler
    - Use auth middleware
    - Extract eventId from path parameters
    - Call Events service
    - Handle duplicate interest errors
    - _Requirements: 5.1, 5.3, 10.4, 14.8_
  
  - [ ] 11.5 Implement Feedback handler (src/handlers/feedback/)
    - Implement POST /zones/{zoneId}/feedback handler
    - Use auth middleware
    - Extract zoneId from path parameters
    - Validate traits array and reported flag
    - Call Feedback service
    - Handle duplicate feedback errors
    - _Requirements: 6.1, 6.2, 10.4, 14.10_
  
  - [ ] 11.6 Implement Feed handler (src/handlers/feed/)
    - Implement GET /feed handler
    - Use auth middleware
    - Extract city from query parameters
    - Call Feed service
    - _Requirements: 4.1, 10.4, 14.7_
  
  - [ ]* 11.7 Write property test for protected endpoint authentication
    - **Property 19: Protected endpoint authentication**
    - **Validates: Requirements 7.2**
  
  - [ ]* 11.8 Write unit tests for all handlers
    - Test request parsing and validation
    - Test auth middleware integration
    - Test service invocation
    - Test response mapping
    - Test error handling (400, 401, 404, 409, 500)
    - _Requirements: 1.1-1.4, 2.1-2.8, 3.1, 4.1, 5.1, 6.1_

- [ ] 12. Implement AWS CDK infrastructure
  - [ ] 12.1 Create CDK app entry point (infrastructure/bin/app.ts)
    - Initialize CDK app
    - Instantiate main stack
    - _Requirements: 9.1_
  
  - [ ] 12.2 Create main CDK stack (infrastructure/lib/almond-stack.ts)
    - Define stack with all resources
    - _Requirements: 9.1_
  
  - [ ] 12.3 Define Cognito User Pool (infrastructure/lib/almond-stack.ts)
    - Create Cognito User Pool with email authentication
    - Create User Pool Client
    - Configure JWT token settings
    - Export pool ID and client ID
    - _Requirements: 7.1, 7.6, 9.5_
  
  - [ ] 12.4 Define DynamoDB tables (infrastructure/lib/almond-stack.ts)
    - Create SocialZones table (PK=city, SK=zoneId)
    - Create ExternalEvents table (PK=city, SK=eventId)
    - Create VerifiedVenues table (PK=city, SK=venueId)
    - Create UserEventInterests table (PK=userId, SK=eventId)
    - Create ZoneFeedback table (PK=zoneId, SK=userId)
    - Configure billing mode (PAY_PER_REQUEST)
    - Export table names
    - _Requirements: 8.1-8.5, 9.4_
  
  - [ ] 12.5 Define Lambda functions (infrastructure/lib/almond-stack.ts)
    - Create Lambda function for each handler (users, zones, venues, events, feedback, feed)
    - Configure Node.js runtime, memory, timeout
    - Set environment variables (table names, Cognito pool ID)
    - Bundle TypeScript code
    - _Requirements: 9.3_
  
  - [ ] 12.6 Define IAM roles and policies (infrastructure/lib/almond-stack.ts)
    - Create execution role for each Lambda
    - Grant DynamoDB read/write permissions (least privilege)
    - Grant Cognito token validation permissions
    - _Requirements: 9.6_
  
  - [ ] 12.7 Define API Gateway (infrastructure/lib/almond-stack.ts)
    - Create REST API
    - Define Cognito authorizer
    - Create routes for all endpoints (POST /users/profile, GET /users/me, etc.)
    - Integrate routes with Lambda functions
    - Configure CORS
    - _Requirements: 9.2, 14.1-14.10_
  
  - [ ] 12.8 Define EventBridge rule (infrastructure/lib/almond-stack.ts)
    - Create placeholder EventBridge rule for scheduled scraping
    - Add comment indicating future scraper Lambda integration
    - _Requirements: 9.7_
  
  - [ ] 12.9 Add CDK outputs
    - Output API Gateway URL
    - Output Cognito User Pool ID
    - Output Cognito Client ID
    - _Requirements: 9.1_

- [ ] 13. Create deployment and local development scripts
  - [ ] 13.1 Create deployment script (scripts/deploy.sh)
    - Run TypeScript compilation
    - Run CDK synth
    - Run CDK deploy
    - _Requirements: 9.1, 13.5_
  
  - [ ] 13.2 Create local setup script (scripts/setup-local.sh)
    - Install dependencies
    - Set up DynamoDB Local (optional)
    - Create .env.local template
    - _Requirements: 13.5, 13.6_
  
  - [ ] 13.3 Create test script (package.json scripts)
    - Add npm script for running all tests
    - Add npm script for running only unit tests
    - Add npm script for running only property tests
    - Add npm script for test coverage
    - _Requirements: 12.1, 12.2_

- [ ] 14. Final checkpoint - Ensure all tests pass and infrastructure deploys
  - Run full test suite (unit + property tests)
  - Run linter and fix any issues
  - Verify TypeScript compilation with no errors
  - Verify CDK synth produces valid CloudFormation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples and edge cases
- All code uses TypeScript strict mode with no 'any' types
- Infrastructure is fully defined as code using AWS CDK
- Domain logic is pure and testable, handlers are thin orchestration layers
