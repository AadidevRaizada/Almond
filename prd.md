# 📄 Product Requirements Document (PRD)

**Project:** Almond – MVP Backend Scaffolding  
**Tool Target:** Kiro AI IDE  
**Team:** Kiro  
**Team Lead:** Aadidev Raizada  






You said:
the entire PRD dawg


ChatGPT said:
markdown
Copy code
# 📄 Product Requirements Document (PRD)  
## Almond – MVP Backend Scaffolding

**Tool Target:** Kiro AI IDE  
**Project:** Almond  
**Prepared for:** Team Kiro  
**Team Lead:** Aadidev Raizada  
**Prepared by:** Anupam Raizada  

---

## 1. Objective

Kiro AI IDE must generate the initial backend scaffold for the Almond MVP using:

- AWS Serverless architecture
- Node.js + TypeScript
- AWS API Gateway
- AWS Lambda
- AWS DynamoDB
- AWS Cognito for authentication

The generated project must be a production-grade monorepo structure with:

- strict TypeScript typing
- domain-based service isolation
- shared contracts and models
- authentication middleware
- infrastructure as code (AWS CDK preferred)

This PRD covers only scaffolding and foundation.  
No full business logic is required.

---

## 2. In Scope

Kiro must generate:

- backend project folder structure
- authentication and authorization setup
- API handler skeletons
- domain services and repositories
- DynamoDB table definitions
- request and response contracts
- shared utilities and middleware
- deployable infrastructure code
- local development configuration

---

## 3. Out of Scope

- frontend / mobile application
- scraping logic
- recommendation and matching algorithms
- AI moderation logic
- trust score calculation logic
- UI flows

Only placeholders and interfaces are required for these areas.

---

## 4. Architectural Style

- Serverless microservice-oriented architecture
- REST APIs via API Gateway
- Domain-driven internal structure
- Event-driven integration for background jobs

---

## 5. Required Folder Structure

Kiro must generate the following structure exactly:

almond-backend/
│
├─ package.json
├─ tsconfig.json
├─ esbuild.config.ts
├─ .env.example
├─ README.md
│
├─ infrastructure/
│ ├─ stack.ts
│ ├─ api.ts
│ ├─ auth.ts
│ ├─ dynamodb.ts
│ └─ eventbridge.ts
│
├─ src/
│ ├─ shared/
│ │ ├─ auth/
│ │ │ ├─ authMiddleware.ts
│ │ │ └─ types.ts
│ │ ├─ http/
│ │ │ ├─ apiResponse.ts
│ │ │ └─ apiError.ts
│ │ ├─ validation/
│ │ │ └─ schemas.ts
│ │ ├─ config/
│ │ │ └─ env.ts
│ │ └─ observability/
│ │ └─ logger.ts
│ │
│ ├─ domains/
│ │ ├─ users/
│ │ ├─ zones/
│ │ ├─ venues/
│ │ ├─ feed/
│ │ ├─ events/
│ │ └─ feedback/
│ │
│ └─ handlers/
│ ├─ users/
│ ├─ zones/
│ ├─ venues/
│ ├─ feed/
│ ├─ events/
│ └─ feedback/
│
└─ scripts/
└─ local-setup.ts

yaml
Copy code

---

## 6. Domain Decomposition

Each domain folder must contain:

model.ts
repository.ts
service.ts
contracts.ts

yaml
Copy code

Rules:

- handlers must call services only
- services must depend on repositories through interfaces
- handlers must never access DynamoDB directly

---

## 7. Authentication & Identity

### 7.1 Authentication Provider

AWS Cognito User Pool must be used.

---

### 7.2 Required Auth Flow

- email and OAuth compatible
- JWT-based authentication
- every protected endpoint must validate:
  - access token
  - expiration
  - issuer and audience
  - user identity

---

### 7.3 Middleware Contract

`src/shared/auth/authMiddleware.ts` must:

- validate JWT using Cognito JWKs
- extract authenticated user id
- attach user context to the request

```ts
export interface AuthContext {
  userId: string
  email?: string
}
7.4 Privacy Constraint
Only the following user identity fields may be passed into domain services:

userId

firstName (future)

trustScore (future)

Email must not be exposed to any domain service.

8. API Endpoints (Scaffold Only)
Kiro must generate handler stubs for the following endpoints.

Users
bash
Copy code
POST /users/profile
GET  /users/me
Zones
bash
Copy code
POST /zones
GET  /zones
POST /zones/{zoneId}/join
POST /zones/{zoneId}/accept
Feed
bash
Copy code
GET /feed
Events
bash
Copy code
POST /events/{eventId}/interest
Venues
bash
Copy code
GET /venues/recommended
Feedback
bash
Copy code
POST /zones/{zoneId}/feedback
9. DynamoDB Tables (Scaffold Only)
Infrastructure and repository skeletons must be generated for:

9.1 SocialZones
makefile
Copy code
PK: city
SK: zoneId
9.2 ExternalEvents
makefile
Copy code
PK: city
SK: eventId
9.3 VerifiedVenues
makefile
Copy code
PK: city
SK: venueId
9.4 UserEventInterests
makefile
Copy code
PK: userId
SK: eventId
9.5 ZoneFeedback
makefile
Copy code
PK: zoneId
SK: userId
10. Core Domain Models
10.1 Social Zone
ts
Copy code
export interface SocialZone {
  zoneId: string
  city: string
  type: "coffee" | "walk" | "discussion"
  maxParticipants: 2 | 3 | 4
  timeWindow: {
    start: string
    end: string
  }
  participants: ZoneParticipant[]
  status: "open" | "pending" | "confirmed" | "expired"
  venueId?: string
}
10.2 Zone Participant
ts
Copy code
export interface ZoneParticipant {
  userId: string
  accepted: boolean
}
10.3 Verified Venue
ts
Copy code
export interface VerifiedVenue {
  venueId: string
  city: string
  name: string
  area: string
  lat?: number
  lng?: number
  verified: boolean
}
10.4 Zone Feedback
ts
Copy code
export interface ZoneFeedback {
  zoneId: string
  userId: string
  traits: string[]
  reported?: boolean
}
11. Mandatory Invariants
Kiro must scaffold guards and validation utilities enforcing:

group size must always be between 2 and 4

venueId must remain undefined until all participants accept

a user cannot accept a zone without joining it

duplicate joins are forbidden

feedback can be submitted only once per user per zone

12. Service Responsibilities
zones/service.ts
Must expose:

scss
Copy code
createZone()
joinZone()
acceptZone()
listZones()
feed/service.ts
Must expose:

scss
Copy code
getUnifiedFeed()
The implementation must return a placeholder merged list from:

zones repository

events repository

venues/service.ts
Must expose:

scss
Copy code
getRecommendedVenues()
events/service.ts
Must expose:

scss
Copy code
registerInterest()
feedback/service.ts
Must expose:

scss
Copy code
submitFeedback()
13. EventBridge Integration (Scaffold Only)
Kiro must generate:

EventBridge scheduled rule

placeholder Lambda handler

scss
Copy code
scrapeExternalEvents()
No scraping logic is required.

14. Infrastructure as Code
Kiro must generate AWS CDK based infrastructure.

The infrastructure must define:

API Gateway routes

Lambda functions per handler

Cognito user pool and app client

DynamoDB tables

IAM roles and policies

EventBridge rule and target

environment variable wiring

15. Environment & Configuration
src/shared/config/env.ts must expose:

nginx
Copy code
REGION
STAGE
COGNITO_USER_POOL_ID
COGNITO_CLIENT_ID
16. Error & Response Standard
Kiro must generate unified helpers:

ts
Copy code
success<T>(data: T)
error(code: string, message: string)
All handlers must use these helpers.

17. Observability
Every handler must log:

AWS request id

authenticated user id (if present)

domain name

action name

18. Testing Skeleton
Kiro must scaffold testing support using:

Jest

fast-check

Folder:

Copy code
tests/
  zones.service.spec.ts
  feed.service.spec.ts
19. Property-Based Tests
The following properties must be scaffolded:

participant count never exceeds 4

venue is never assigned before all participants accept

the same user cannot accept the same zone twice

feedback per (zoneId, userId) is at most one

20. Local Development
Kiro must generate:

local Lambda execution setup

local environment loading

DynamoDB Local configuration

bootstrap script

arduino
Copy code
scripts/local-setup.ts
21. README Requirements
The generated README must include:

project overview

how to install

how to run locally

how to deploy using CDK

how authentication is wired

how to add a new domain module

22. Non-Functional Requirements
TypeScript strict mode enabled

no usage of any

repositories must be interface driven

services must be pure and testable

handlers must be thin and orchestration-only

code must be lint-ready

23. Explicit Instructions to Kiro AI IDE
Kiro must:

generate scaffolding only

generate placeholder business logic

generate all interfaces and contracts

generate infrastructure code

not merge multiple domains into one service

not skip any domain listed in this PRD

keep each domain independently deployable as a Lambda set

24. Acceptance Criteria
The scaffold is accepted only if:

the project builds successfully

the CDK stack synthesizes without error

all endpoints exist and return stub responses

protected endpoints require Cognito authentication

domain boundaries are respected