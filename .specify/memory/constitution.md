# InnovatEPAM Portal Constitution

## Core Principles

### Modular Layered Architecture
The system must follow a modular layered architecture. This ensures scalability, maintainability, and clear separation of concerns.

### Clear Separation Between Frontend and Backend
Frontend and backend code must remain independent. Communication between the two layers must occur through well-defined APIs.

### Controllers Must Not Contain Business Logic
Controllers are responsible for handling HTTP requests and responses. All business logic must reside in service classes.

### Business Logic Must Live in Services
Service classes encapsulate all business logic. This ensures reusability and testability of core application functionality.

### Data Access Must Use Repository Pattern
All data access operations must be implemented using the repository pattern. This abstracts the data layer and promotes testability.

## Code Quality

### Descriptive Variable and Function Names
All variables and functions must have descriptive names that clearly convey their purpose.

### Small, Single-Responsibility Functions
Functions must be small and adhere to the single-responsibility principle. Each function should perform one task only.

### No Hardcoded Secrets
Secrets must never be hardcoded in the codebase. Use environment variables to manage sensitive information.

### Environment Variables for Configuration
All configuration values must be stored in environment variables. This ensures flexibility and security.

### Simple Solutions Over Clever Ones
Favor simple, clear, and maintainable solutions over overly clever or complex implementations.

## Testing Principles

### TDD Mandatory for Backend Features
Test-driven development (TDD) is mandatory for all backend features. Write tests before implementing functionality.

### Authentication and Status Transitions Must Be Tested
Authentication mechanisms and status transitions must have comprehensive test coverage.

### Testing Pyramid with 80% Coverage on Business Logic
Follow the testing pyramid strategy, ensuring 80% test coverage for business logic.

### Tests Must Be Deterministic
Tests must produce consistent results regardless of the environment or execution order.

## Security

### JWT-Based Authentication
Authentication must use JSON Web Tokens (JWT) to ensure secure and stateless user sessions.

### Role-Based Authorization Middleware
Implement middleware to enforce role-based access control (RBAC) for all protected resources.

### Validate File Upload (Type + Max Size)
All file uploads must be validated for type and size to prevent malicious uploads.

## Implementation Process

### Implement Feature by Feature
Features must be implemented one at a time in the following order: Authentication → Idea → Listing → Evaluation.

### Stop After Each Major Feature for Review
Pause development after completing each major feature to conduct a thorough review.

### Show Changes After Each Major Feature
Present and document changes after completing each major feature to ensure alignment with project goals.

## Governance

The constitution supersedes all other practices. Amendments require documentation, approval, and a migration plan. All pull requests and reviews must verify compliance with the constitution. Complexity must be justified, and the [GUIDANCE_FILE] must be used for runtime development guidance.

**Version**: 1.0.0 | **Ratified**: 2026-02-25 | **Last Amended**: 2026-02-25
