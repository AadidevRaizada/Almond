# Requirements Document

## Introduction

Almond is an MVP backend system for social zone coordination using AWS Serverless architecture. The system enables users to create and join small social gatherings (zones) in verified venues, discover external events, and receive personalized recommendations through a unified feed. The backend uses API Gateway, Lambda, DynamoDB, and Cognito to provide a scalable, event-driven architecture with strict type safety and domain isolation.

## Glossary

- **System**: The Almond backend application
- **User**: An authenticated individual using the Almond platform
- **Zone**: A small social gathering (2-4 participants) at a verified venue
- **Venue**: A verified physical location where zones can meet
- **Feed**: A unified stream of zones, events, and venue recommendations
- **Event**: An external event that users can express interest in
- **Participant**: A user who has joined a zone
- **Trust_Score**: A numerical reputation metric for users
- **City**: A geographic location used for partitioning data
- **Domain**: A logical grouping of related business functionality
- **Handler**: A Lambda function that processes API requests
- **Repository**: An interface for data access operations
- **Service**: Pure business logic implementation
- **Auth_Middleware**: Component that validates JWT tokens and extracts user context

## Requirements

### Requirement 1: User Profile Management

**User Story:** As a user, I want to manage my profile, so that I can participate in zones with verified identity information.

#### Acceptance Criteria

1. WHEN a user creates a profile, THE System SHALL store userId, firstName, and trustScore
2. WHEN a user requests their profile, THE System SHALL return only userId, firstName, and trustScore
3. THE System SHALL authenticate all profile requests using JWT tokens from Cognito
4. WHEN an unauthenticated request is made, THE System SHALL reject it with an authentication error

### Requirement 2: Social Zone Creation and Management

**User Story:** As a user, I want to create and manage social zones, so that I can coordinate small gatherings with other users.

#### Acceptance Criteria

1. WHEN a user creates a zone, THE System SHALL initialize it with zoneId, city, type, maxParticipants (2-4), timeWindow, empty participants list, and pending status
2. WHEN a user joins a zone, THE System SHALL add them to the participants list with accepted=false
3. WHEN a user accepts a zone invitation, THE System SHALL set their accepted status to true
4. WHEN all participants accept, THE System SHALL assign a venueId to the zone
5. THE System SHALL prevent venueId assignment until all participants have accepted
6. THE System SHALL enforce maxParticipants between 2 and 4 inclusive
7. WHEN a user attempts to join a zone they are already in, THE System SHALL reject the duplicate join
8. WHEN a user attempts to accept without first joining, THE System SHALL reject the acceptance
9. WHEN querying zones, THE System SHALL partition by city for efficient retrieval

### Requirement 3: Venue Recommendations

**User Story:** As a user, I want to discover verified venues, so that I can find suitable locations for social gatherings.

#### Acceptance Criteria

1. WHEN a user requests venue recommendations, THE System SHALL return verified venues for their city
2. THE System SHALL store venues with venueId, city, name, area, latitude, longitude, and verified status
3. THE System SHALL partition venue data by city

### Requirement 4: Unified Feed

**User Story:** As a user, I want to view a unified feed, so that I can discover zones, events, and venues in one place.

#### Acceptance Criteria

1. WHEN a user requests their feed, THE System SHALL aggregate data from zones, events, and venues
2. THE System SHALL return feed items relevant to the user's context

### Requirement 5: External Event Interests

**User Story:** As a user, I want to express interest in external events, so that I can discover and track events I care about.

#### Acceptance Criteria

1. WHEN a user expresses interest in an event, THE System SHALL record the (userId, eventId) pair
2. THE System SHALL store events partitioned by city
3. THE System SHALL prevent duplicate interest expressions for the same (userId, eventId) pair

### Requirement 6: Zone Feedback Submission

**User Story:** As a user, I want to submit feedback about zones, so that I can report issues or share experiences.

#### Acceptance Criteria

1. WHEN a user submits feedback for a zone, THE System SHALL store it with zoneId, userId, traits, and reported flag
2. THE System SHALL allow feedback submission at most once per (zoneId, userId) pair
3. WHEN a user attempts to submit duplicate feedback, THE System SHALL reject it

### Requirement 7: Authentication and Authorization

**User Story:** As a system administrator, I want secure authentication, so that only authorized users can access protected resources.

#### Acceptance Criteria

1. THE System SHALL use AWS Cognito User Pool for authentication
2. THE System SHALL validate JWT tokens on all protected endpoints
3. WHEN a valid token is provided, THE Auth_Middleware SHALL extract userId, firstName, and trustScore
4. THE Auth_Middleware SHALL expose only userId, firstName, and trustScore to downstream services
5. WHEN an invalid token is provided, THE System SHALL return an authentication error
6. THE System SHALL support email-based authentication
7. WHERE OAuth is configured, THE System SHALL support OAuth authentication

### Requirement 8: Data Storage and Partitioning

**User Story:** As a system architect, I want efficient data storage, so that the system scales with geographic distribution.

#### Acceptance Criteria

1. THE System SHALL store social zones in a SocialZones table with PK=city and SK=zoneId
2. THE System SHALL store external events in an ExternalEvents table with PK=city and SK=eventId
3. THE System SHALL store verified venues in a VerifiedVenues table with PK=city and SK=venueId
4. THE System SHALL store user event interests in a UserEventInterests table with PK=userId and SK=eventId
5. THE System SHALL store zone feedback in a ZoneFeedback table with PK=zoneId and SK=userId

### Requirement 9: Infrastructure as Code

**User Story:** As a DevOps engineer, I want infrastructure defined as code, so that deployments are reproducible and version-controlled.

#### Acceptance Criteria

1. THE System SHALL define all infrastructure using AWS CDK
2. THE System SHALL provision API Gateway with routes for all endpoints
3. THE System SHALL provision Lambda functions for each API handler
4. THE System SHALL provision DynamoDB tables with appropriate partition and sort keys
5. THE System SHALL provision Cognito User Pool and App Client
6. THE System SHALL provision IAM roles and policies with least-privilege access
7. WHERE scheduled scraping is needed, THE System SHALL provision EventBridge rules

### Requirement 10: Domain-Driven Architecture

**User Story:** As a developer, I want clear domain boundaries, so that the codebase is maintainable and testable.

#### Acceptance Criteria

1. THE System SHALL organize code into domains: Users, Zones, Venues, Feed, Events, Feedback
2. WHEN domain logic is implemented, THE System SHALL use pure, testable service functions
3. THE System SHALL define repository interfaces for data access
4. THE System SHALL implement handlers as thin orchestration layers
5. THE System SHALL share common functionality through a shared module

### Requirement 11: Type Safety and Code Quality

**User Story:** As a developer, I want strict type safety, so that runtime errors are minimized.

#### Acceptance Criteria

1. THE System SHALL use TypeScript in strict mode
2. THE System SHALL prohibit the use of 'any' type
3. THE System SHALL define explicit types for all domain models
4. THE System SHALL define explicit types for all API contracts
5. THE System SHALL pass linting without errors

### Requirement 12: Testing Strategy

**User Story:** As a developer, I want comprehensive testing, so that invariants are verified and regressions are prevented.

#### Acceptance Criteria

1. THE System SHALL use Jest as the testing framework
2. THE System SHALL use fast-check for property-based testing
3. THE System SHALL verify that participant count never exceeds maxParticipants
4. THE System SHALL verify that venueId is never assigned before all participants accept
5. THE System SHALL verify that a user cannot accept the same zone twice
6. THE System SHALL verify that feedback is submitted at most once per (zoneId, userId) pair

### Requirement 13: Project Structure

**User Story:** As a developer, I want a well-organized monorepo, so that code is discoverable and maintainable.

#### Acceptance Criteria

1. THE System SHALL organize infrastructure code in an infrastructure/ directory
2. THE System SHALL organize shared utilities in a src/shared/ directory
3. THE System SHALL organize domain code in a src/domains/ directory
4. THE System SHALL organize Lambda handlers in a src/handlers/ directory
5. THE System SHALL organize setup scripts in a scripts/ directory
6. THE System SHALL provide configuration for local development

### Requirement 14: API Endpoint Scaffolding

**User Story:** As a developer, I want API endpoints scaffolded, so that I can implement business logic without boilerplate setup.

#### Acceptance Criteria

1. THE System SHALL provide a POST /users/profile endpoint
2. THE System SHALL provide a GET /users/me endpoint
3. THE System SHALL provide a POST /zones endpoint
4. THE System SHALL provide a GET /zones endpoint
5. THE System SHALL provide a POST /zones/{zoneId}/join endpoint
6. THE System SHALL provide a POST /zones/{zoneId}/accept endpoint
7. THE System SHALL provide a GET /feed endpoint
8. THE System SHALL provide a POST /events/{eventId}/interest endpoint
9. THE System SHALL provide a GET /venues/recommended endpoint
10. THE System SHALL provide a POST /zones/{zoneId}/feedback endpoint
