# Design Document: Almond Backend Scaffold

## Overview

The Almond backend is a serverless, domain-driven system built on AWS infrastructure. It provides REST APIs for social zone coordination, venue discovery, event interests, and personalized feeds. The architecture emphasizes strict type safety, testability, and clear separation of concerns through domain isolation.

The system uses:
- **API Gateway** for HTTP routing
- **Lambda** for compute (one function per handler)
- **DynamoDB** for data persistence with city-based partitioning
- **Cognito** for authentication and user management
- **AWS CDK** for infrastructure as code

The codebase is organized as a TypeScript monorepo with strict typing, interface-driven repositories, pure service functions, and thin orchestration handlers.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Client[Client Application]
    APIG[API Gateway]
    Auth[Cognito User Pool]
    
    Client -->|HTTPS| APIG
    Client -->|Authenticate| Auth
    APIG -->|JWT Validation| Auth
    
    APIG -->|Invoke| UsersHandler[Users Lambda]
    APIG -->|Invoke| ZonesHandler[Zones Lambda]
    APIG -->|Invoke| VenuesHandler[Venues Lambda]
    APIG -->|Invoke| FeedHandler[Feed Lambda]
    APIG -->|Invoke| EventsHandler[Events Lambda]
    APIG -->|Invoke| FeedbackHandler[Feedback Lambda]
    
    UsersHandler -->|Read/Write| DDB[(DynamoDB)]
    ZonesHandler -->|Read/Write| DDB
    VenuesHandler -->|Read/Write| DDB
    FeedHandler -->|Read| DDB
    EventsHandler -->|Read/Write| DDB
    FeedbackHandler -->|Read/Write| DDB
    
    EventBridge[EventBridge] -->|Scheduled| ScraperLambda[Event Scraper Lambda]
    ScraperLambda -->|Write| DDB
```

### Domain Architecture

The system is organized into six domains, each with clear boundaries:

1. **Users Domain**: Profile management and user context
2. **Zones Domain**: Social zone creation, joining, acceptance, and venue assignment
3. **Venues Domain**: Verified venue storage and recommendations
4. **Feed Domain**: Aggregation of zones, events, and venues
5. **Events Domain**: External event storage and user interest tracking
6. **Feedback Domain**: Zone feedback submission and storage

Each domain follows a layered architecture:
- **Handler Layer**: Thin orchestration, request/response mapping
- **Service Layer**: Pure business logic, no side effects
- **Repository Layer**: Data access abstraction
- **Model Layer**: Domain entities and value objects

### Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant APIG as API Gateway
    participant Auth as Auth Middleware
    participant Cognito
    participant Handler as Lambda Handler
    
    Client->>APIG: Request + JWT Token
    APIG->>Auth: Validate Token
    Auth->>Cognito: Verify JWT
    Cognito-->>Auth: Token Valid + Claims
    Auth->>Auth: Extract userId, firstName, trustScore
    Auth->>Handler: Invoke with User Context
    Handler-->>Client: Response
```

The Auth Middleware:
1. Extracts JWT from Authorization header
2. Validates token with Cognito
3. Extracts only userId, firstName, and trustScore from claims
4. Passes sanitized user context to handlers
5. Rejects invalid tokens with 401 Unauthorized

## Components and Interfaces

### Shared Components

#### Auth Middleware

```typescript
interface UserContext {
  userId: string;
  firstName: string;
  trustScore: number;
}

interface AuthMiddleware {
  validateToken(token: string): Promise<UserContext>;
}
```

The middleware validates JWT tokens and extracts minimal user context. It enforces the privacy constraint by exposing only three fields to downstream services.

#### HTTP Utilities

```typescript
interface ApiResponse<T> {
  statusCode: number;
  body: string;
  headers: Record<string, string>;
}

function successResponse<T>(data: T): ApiResponse<T>
function errorResponse(statusCode: number, message: string): ApiResponse<never>
```

Standardized response builders for consistent API contracts.

#### Validation Utilities

```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function validateRequired(value: unknown, fieldName: string): ValidationResult
function validateRange(value: number, min: number, max: number, fieldName: string): ValidationResult
function validateEnum<T>(value: unknown, allowedValues: T[], fieldName: string): ValidationResult
```

Reusable validation functions for input sanitization.

### Domain Models

#### Zones Domain

```typescript
type ZoneType = 'coffee' | 'walk' | 'discussion';
type ZoneStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

interface ZoneParticipant {
  userId: string;
  accepted: boolean;
}

interface SocialZone {
  zoneId: string;
  city: string;
  type: ZoneType;
  maxParticipants: number; // 2-4
  timeWindow: {
    start: string; // ISO 8601
    end: string;   // ISO 8601
  };
  participants: ZoneParticipant[];
  status: ZoneStatus;
  venueId?: string; // undefined until all accept
  createdAt: string;
  updatedAt: string;
}
```

**Invariants:**
- `maxParticipants` must be between 2 and 4 inclusive
- `venueId` must be undefined when any participant has `accepted=false`
- `participants` array must not contain duplicate `userId` values
- A participant must exist in `participants` before their `accepted` can be true

#### Venues Domain

```typescript
interface VerifiedVenue {
  venueId: string;
  city: string;
  name: string;
  area: string;
  location: {
    latitude: number;
    longitude: number;
  };
  verified: boolean;
  createdAt: string;
}
```

#### Events Domain

```typescript
interface ExternalEvent {
  eventId: string;
  city: string;
  name: string;
  description: string;
  startTime: string; // ISO 8601
  endTime: string;   // ISO 8601
  location: string;
  createdAt: string;
}

interface UserEventInterest {
  userId: string;
  eventId: string;
  expressedAt: string;
}
```

**Invariants:**
- A (userId, eventId) pair can appear at most once in UserEventInterest

#### Feedback Domain

```typescript
interface ZoneFeedback {
  zoneId: string;
  userId: string;
  traits: string[]; // e.g., ["friendly", "punctual"]
  reported: boolean;
  submittedAt: string;
}
```

**Invariants:**
- A (zoneId, userId) pair can appear at most once in ZoneFeedback

#### Users Domain

```typescript
interface UserProfile {
  userId: string;
  firstName: string;
  trustScore: number;
  email: string;
  createdAt: string;
  updatedAt: string;
}

// Public view (exposed via API)
interface PublicUserProfile {
  userId: string;
  firstName: string;
  trustScore: number;
}
```

### Repository Interfaces

#### Zones Repository

```typescript
interface ZonesRepository {
  createZone(zone: SocialZone): Promise<void>;
  getZoneById(city: string, zoneId: string): Promise<SocialZone | null>;
  listZonesByCity(city: string): Promise<SocialZone[]>;
  updateZone(zone: SocialZone): Promise<void>;
  addParticipant(city: string, zoneId: string, participant: ZoneParticipant): Promise<void>;
  updateParticipantAcceptance(city: string, zoneId: string, userId: string, accepted: boolean): Promise<void>;
  assignVenue(city: string, zoneId: string, venueId: string): Promise<void>;
}
```

#### Venues Repository

```typescript
interface VenuesRepository {
  createVenue(venue: VerifiedVenue): Promise<void>;
  getVenueById(city: string, venueId: string): Promise<VerifiedVenue | null>;
  listVerifiedVenuesByCity(city: string): Promise<VerifiedVenue[]>;
}
```

#### Events Repository

```typescript
interface EventsRepository {
  createEvent(event: ExternalEvent): Promise<void>;
  getEventById(city: string, eventId: string): Promise<ExternalEvent | null>;
  listEventsByCity(city: string): Promise<ExternalEvent[]>;
  expressInterest(interest: UserEventInterest): Promise<void>;
  getUserInterests(userId: string): Promise<UserEventInterest[]>;
  hasUserExpressedInterest(userId: string, eventId: string): Promise<boolean>;
}
```

#### Feedback Repository

```typescript
interface FeedbackRepository {
  submitFeedback(feedback: ZoneFeedback): Promise<void>;
  getFeedbackForZone(zoneId: string): Promise<ZoneFeedback[]>;
  hasUserSubmittedFeedback(zoneId: string, userId: string): Promise<boolean>;
}
```

#### Users Repository

```typescript
interface UsersRepository {
  createProfile(profile: UserProfile): Promise<void>;
  getProfileById(userId: string): Promise<UserProfile | null>;
  updateProfile(profile: UserProfile): Promise<void>;
}
```

### Service Interfaces

Services contain pure business logic and return results or errors. They do not perform I/O directly.

#### Zones Service

```typescript
interface CreateZoneInput {
  city: string;
  type: ZoneType;
  maxParticipants: number;
  timeWindow: { start: string; end: string };
  creatorUserId: string;
}

interface JoinZoneInput {
  city: string;
  zoneId: string;
  userId: string;
}

interface AcceptZoneInput {
  city: string;
  zoneId: string;
  userId: string;
}

interface ZonesService {
  createZone(input: CreateZoneInput): Promise<SocialZone>;
  joinZone(input: JoinZoneInput): Promise<SocialZone>;
  acceptZone(input: AcceptZoneInput): Promise<SocialZone>;
  listZones(city: string): Promise<SocialZone[]>;
}
```

**Business Rules:**
- `createZone`: Validates maxParticipants (2-4), creates zone with creator as first participant (accepted=false)
- `joinZone`: Checks for duplicate userId, adds participant with accepted=false
- `acceptZone`: Checks user is participant, sets accepted=true, assigns venueId if all accepted

#### Venues Service

```typescript
interface VenuesService {
  getRecommendedVenues(city: string): Promise<VerifiedVenue[]>;
}
```

#### Events Service

```typescript
interface ExpressInterestInput {
  userId: string;
  eventId: string;
  city: string;
}

interface EventsService {
  expressInterest(input: ExpressInterestInput): Promise<void>;
}
```

**Business Rules:**
- `expressInterest`: Checks for duplicate (userId, eventId), rejects if exists

#### Feedback Service

```typescript
interface SubmitFeedbackInput {
  zoneId: string;
  userId: string;
  traits: string[];
  reported: boolean;
}

interface FeedbackService {
  submitFeedback(input: SubmitFeedbackInput): Promise<void>;
}
```

**Business Rules:**
- `submitFeedback`: Checks for duplicate (zoneId, userId), rejects if exists

#### Feed Service

```typescript
interface FeedItem {
  type: 'zone' | 'event' | 'venue';
  data: SocialZone | ExternalEvent | VerifiedVenue;
}

interface FeedService {
  getFeed(userId: string, city: string): Promise<FeedItem[]>;
}
```

**Business Rules:**
- `getFeed`: Aggregates zones, events, and venues for the user's city

#### Users Service

```typescript
interface CreateProfileInput {
  userId: string;
  firstName: string;
  email: string;
}

interface UsersService {
  createProfile(input: CreateProfileInput): Promise<PublicUserProfile>;
  getProfile(userId: string): Promise<PublicUserProfile>;
}
```

### Handler Structure

Each handler follows this pattern:

```typescript
interface LambdaEvent {
  headers: Record<string, string>;
  body: string;
  pathParameters?: Record<string, string>;
  queryStringParameters?: Record<string, string>;
}

async function handler(event: LambdaEvent): Promise<ApiResponse<unknown>> {
  try {
    // 1. Validate and extract auth token
    const userContext = await authMiddleware.validateToken(event.headers.Authorization);
    
    // 2. Parse and validate request body
    const input = JSON.parse(event.body);
    const validation = validateInput(input);
    if (!validation.valid) {
      return errorResponse(400, validation.errors.join(', '));
    }
    
    // 3. Call service
    const result = await service.operation(input);
    
    // 4. Return response
    return successResponse(result);
  } catch (error) {
    // 5. Handle errors
    return errorResponse(500, 'Internal server error');
  }
}
```

Handlers are thin orchestration layers that:
- Extract and validate authentication
- Parse and validate input
- Invoke service methods
- Map results to HTTP responses
- Handle errors consistently

## Data Models

### DynamoDB Table Schemas

#### SocialZones Table

- **Partition Key**: `city` (String)
- **Sort Key**: `zoneId` (String)
- **Attributes**: All fields from SocialZone model
- **Access Patterns**:
  - Get zone by city and zoneId
  - List all zones in a city
  - Update zone attributes

#### ExternalEvents Table

- **Partition Key**: `city` (String)
- **Sort Key**: `eventId` (String)
- **Attributes**: All fields from ExternalEvent model
- **Access Patterns**:
  - Get event by city and eventId
  - List all events in a city

#### VerifiedVenues Table

- **Partition Key**: `city` (String)
- **Sort Key**: `venueId` (String)
- **Attributes**: All fields from VerifiedVenue model
- **Access Patterns**:
  - Get venue by city and venueId
  - List all verified venues in a city

#### UserEventInterests Table

- **Partition Key**: `userId` (String)
- **Sort Key**: `eventId` (String)
- **Attributes**: All fields from UserEventInterest model
- **Access Patterns**:
  - Get all interests for a user
  - Check if user has expressed interest in specific event

#### ZoneFeedback Table

- **Partition Key**: `zoneId` (String)
- **Sort Key**: `userId` (String)
- **Attributes**: All fields from ZoneFeedback model
- **Access Patterns**:
  - Get all feedback for a zone
  - Check if user has submitted feedback for a zone

### API Contracts

#### POST /users/profile

**Request:**
```typescript
{
  firstName: string;
  email: string;
}
```

**Response:**
```typescript
{
  userId: string;
  firstName: string;
  trustScore: number;
}
```

#### GET /users/me

**Response:**
```typescript
{
  userId: string;
  firstName: string;
  trustScore: number;
}
```

#### POST /zones

**Request:**
```typescript
{
  city: string;
  type: 'coffee' | 'walk' | 'discussion';
  maxParticipants: number; // 2-4
  timeWindow: {
    start: string; // ISO 8601
    end: string;
  };
}
```

**Response:**
```typescript
{
  zoneId: string;
  city: string;
  type: string;
  maxParticipants: number;
  timeWindow: { start: string; end: string };
  participants: Array<{ userId: string; accepted: boolean }>;
  status: string;
  createdAt: string;
  updatedAt: string;
}
```

#### GET /zones

**Query Parameters:**
- `city` (required): string

**Response:**
```typescript
{
  zones: Array<SocialZone>
}
```

#### POST /zones/{zoneId}/join

**Path Parameters:**
- `zoneId`: string

**Request:**
```typescript
{
  city: string;
}
```

**Response:**
```typescript
{
  zoneId: string;
  participants: Array<{ userId: string; accepted: boolean }>;
}
```

#### POST /zones/{zoneId}/accept

**Path Parameters:**
- `zoneId`: string

**Request:**
```typescript
{
  city: string;
}
```

**Response:**
```typescript
{
  zoneId: string;
  participants: Array<{ userId: string; accepted: boolean }>;
  venueId?: string;
}
```

#### GET /feed

**Query Parameters:**
- `city` (required): string

**Response:**
```typescript
{
  items: Array<{
    type: 'zone' | 'event' | 'venue';
    data: SocialZone | ExternalEvent | VerifiedVenue;
  }>
}
```

#### POST /events/{eventId}/interest

**Path Parameters:**
- `eventId`: string

**Request:**
```typescript
{
  city: string;
}
```

**Response:**
```typescript
{
  success: boolean;
}
```

#### GET /venues/recommended

**Query Parameters:**
- `city` (required): string

**Response:**
```typescript
{
  venues: Array<VerifiedVenue>
}
```

#### POST /zones/{zoneId}/feedback

**Path Parameters:**
- `zoneId`: string

**Request:**
```typescript
{
  traits: string[];
  reported: boolean;
}
```

**Response:**
```typescript
{
  success: boolean;
}
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Zone Management Properties

Property 1: Zone initialization completeness
*For any* zone creation request with valid parameters, the created zone should contain zoneId, city, type, maxParticipants, timeWindow, an empty participants list, and pending status.
**Validates: Requirements 2.1**

Property 2: Join adds participant with correct state
*For any* zone and any user not already in the zone, joining should add that user to the participants list with accepted=false.
**Validates: Requirements 2.2**

Property 3: Accept updates participant state
*For any* zone and any user who is a participant, accepting should set their accepted status to true.
**Validates: Requirements 2.3**

Property 4: Venue assignment if and only if all accepted
*For any* zone, venueId should be defined if and only if all participants have accepted=true.
**Validates: Requirements 2.4, 2.5, 12.4**

Property 5: MaxParticipants bounds enforcement
*For any* zone creation request, if maxParticipants is not between 2 and 4 inclusive, the creation should be rejected.
**Validates: Requirements 2.6**

Property 6: Participant count never exceeds maximum
*For any* zone and any sequence of join operations, the number of participants should never exceed maxParticipants.
**Validates: Requirements 12.3**

Property 7: Duplicate join prevention
*For any* zone and any user already in the participants list, attempting to join again should be rejected.
**Validates: Requirements 2.7**

Property 8: Accept requires prior join
*For any* zone and any user not in the participants list, attempting to accept should be rejected.
**Validates: Requirements 2.8**

Property 9: Accept idempotence
*For any* zone and any user who has already accepted, accepting again should either be rejected or have no effect on the zone state.
**Validates: Requirements 12.5**

### User Profile Properties

Property 10: Profile storage completeness
*For any* profile creation request, the stored profile should contain userId, firstName, and trustScore.
**Validates: Requirements 1.1**

Property 11: Profile response privacy
*For any* profile retrieval, the response should contain only userId, firstName, and trustScore, regardless of what additional fields are stored.
**Validates: Requirements 1.2**

### Venue Properties

Property 12: Venue recommendations filtering
*For any* city and any set of venues, the recommended venues should include only those with verified=true and matching the specified city.
**Validates: Requirements 3.1**

Property 13: Venue storage completeness
*For any* venue creation request, the stored venue should contain venueId, city, name, area, latitude, longitude, and verified status.
**Validates: Requirements 3.2**

### Feed Properties

Property 14: Feed aggregation completeness
*For any* user and city, the feed should contain items from zones, events, and venues (assuming data exists in each category).
**Validates: Requirements 4.1**

### Event Interest Properties

Property 15: Interest recording
*For any* valid interest expression, the system should store a record with the (userId, eventId) pair.
**Validates: Requirements 5.1**

Property 16: Duplicate interest prevention
*For any* (userId, eventId) pair that already exists, attempting to express interest again should be rejected.
**Validates: Requirements 5.3**

### Feedback Properties

Property 17: Feedback storage completeness
*For any* feedback submission, the stored feedback should contain zoneId, userId, traits, and reported flag.
**Validates: Requirements 6.1**

Property 18: Feedback uniqueness
*For any* (zoneId, userId) pair that already has feedback, attempting to submit feedback again should be rejected.
**Validates: Requirements 6.2, 6.3, 12.6**

### Authentication Properties

Property 19: Protected endpoint authentication
*For any* protected endpoint and any request without a valid JWT token, the request should be rejected with an authentication error.
**Validates: Requirements 7.2**

Property 20: Auth context extraction
*For any* valid JWT token, the Auth_Middleware should extract exactly userId, firstName, and trustScore, and no other claims.
**Validates: Requirements 7.3, 7.4**

## Error Handling

### Error Categories

1. **Authentication Errors (401)**
   - Missing JWT token
   - Invalid JWT token
   - Expired JWT token

2. **Validation Errors (400)**
   - Invalid maxParticipants (not 2-4)
   - Missing required fields
   - Invalid data types
   - Invalid enum values (zone type, status)

3. **Business Logic Errors (409)**
   - Duplicate join attempt
   - Duplicate interest expression
   - Duplicate feedback submission
   - Accept without join
   - Participant limit exceeded

4. **Not Found Errors (404)**
   - Zone not found
   - Venue not found
   - Event not found
   - User profile not found

5. **Internal Errors (500)**
   - DynamoDB operation failures
   - Unexpected exceptions

### Error Response Format

All errors follow a consistent format:

```typescript
{
  error: {
    code: string;      // e.g., "DUPLICATE_JOIN", "INVALID_TOKEN"
    message: string;   // Human-readable error message
    details?: unknown; // Optional additional context
  }
}
```

### Error Handling Strategy

1. **Input Validation**: Validate all inputs before calling services
2. **Service-Level Errors**: Services throw typed errors (e.g., `DuplicateJoinError`, `ParticipantLimitError`)
3. **Handler-Level Mapping**: Handlers catch typed errors and map to appropriate HTTP status codes
4. **Logging**: All errors are logged with context (userId, operation, timestamp)
5. **User Privacy**: Error messages never expose sensitive data or internal implementation details

## Testing Strategy

### Dual Testing Approach

The system uses both unit tests and property-based tests for comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs

Both approaches are complementary and necessary. Unit tests catch concrete bugs and document expected behavior through examples. Property tests verify general correctness across a wide range of inputs through randomization.

### Property-Based Testing Configuration

**Library**: fast-check (TypeScript/JavaScript property-based testing library)

**Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: almond-backend-scaffold, Property {number}: {property_text}`

**Example Property Test Structure**:

```typescript
import fc from 'fast-check';

describe('Zone Management Properties', () => {
  // Feature: almond-backend-scaffold, Property 4: Venue assignment if and only if all accepted
  it('should assign venueId if and only if all participants accepted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          city: fc.string(),
          zoneId: fc.string(),
          participants: fc.array(
            fc.record({
              userId: fc.string(),
              accepted: fc.boolean()
            }),
            { minLength: 2, maxLength: 4 }
          )
        }),
        async (zone) => {
          // Test logic here
          const allAccepted = zone.participants.every(p => p.accepted);
          const hasVenueId = zone.venueId !== undefined;
          expect(hasVenueId).toBe(allAccepted);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Testing Focus

Unit tests should focus on:
- **Specific examples**: Concrete scenarios that demonstrate correct behavior
- **Edge cases**: Empty lists, boundary values, special characters
- **Error conditions**: Invalid inputs, missing data, constraint violations
- **Integration points**: Handler-to-service, service-to-repository interactions

Avoid writing too many unit tests for scenarios already covered by property tests. For example, if a property test verifies "participant count never exceeds maximum" across all possible inputs, unit tests should focus on specific boundary cases (exactly at limit, one over limit) rather than exhaustive input combinations.

### Test Organization

```
tests/
├── unit/
│   ├── domains/
│   │   ├── zones/
│   │   │   ├── zones.service.test.ts
│   │   │   └── zones.repository.test.ts
│   │   ├── users/
│   │   ├── venues/
│   │   ├── events/
│   │   ├── feedback/
│   │   └── feed/
│   ├── shared/
│   │   ├── auth.test.ts
│   │   ├── validation.test.ts
│   │   └── http.test.ts
│   └── handlers/
│       ├── users.handler.test.ts
│       ├── zones.handler.test.ts
│       └── ...
└── properties/
    ├── zones.properties.test.ts
    ├── users.properties.test.ts
    ├── venues.properties.test.ts
    ├── events.properties.test.ts
    ├── feedback.properties.test.ts
    └── auth.properties.test.ts
```

### Testing Priorities

1. **Critical Invariants** (Property Tests):
   - Participant count limits
   - Venue assignment conditions
   - Duplicate prevention (joins, interests, feedback)
   - Authentication enforcement

2. **Business Logic** (Unit Tests):
   - Zone creation flow
   - Join and accept flow
   - Feed aggregation logic
   - Error handling paths

3. **Integration** (Unit Tests):
   - Handler request/response mapping
   - Service-repository interactions
   - Auth middleware integration

### Mock Strategy

- **Repository Mocks**: Use in-memory implementations for service tests
- **Service Mocks**: Use jest.fn() for handler tests
- **Auth Mocks**: Mock Cognito JWT validation for handler tests
- **DynamoDB Mocks**: Use aws-sdk-mock or DynamoDB Local for repository tests

### Test Data Generators

For property-based tests, define custom generators:

```typescript
// Arbitraries for domain models
const zoneTypeArb = fc.constantFrom('coffee', 'walk', 'discussion');
const maxParticipantsArb = fc.integer({ min: 2, max: 4 });
const participantArb = fc.record({
  userId: fc.uuid(),
  accepted: fc.boolean()
});
const zoneArb = fc.record({
  zoneId: fc.uuid(),
  city: fc.string({ minLength: 1 }),
  type: zoneTypeArb,
  maxParticipants: maxParticipantsArb,
  participants: fc.array(participantArb, { maxLength: 4 }),
  status: fc.constantFrom('pending', 'confirmed', 'completed', 'cancelled'),
  venueId: fc.option(fc.uuid(), { nil: undefined })
});
```

### Continuous Integration

- Run all tests on every commit
- Fail build if any test fails
- Fail build if code coverage drops below 80%
- Run property tests with increased iterations (1000+) in CI for deeper validation
