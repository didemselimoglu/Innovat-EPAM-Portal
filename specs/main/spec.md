# Feature Specification: InnovatEPAM Portal – Full Stack Application

**Feature Branch**: `1-full-stack-application`  
**Created**: 2026-02-25  
**Status**: Draft  
**Input**: User description: "Provide a simple platform where employees submit innovation ideas and admins evaluate them."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Authentication (Priority: P1)

Submitters and admins must be able to register, log in, and log out securely using email and password. Authentication must use JWT tokens.

**Why this priority**: Authentication is the foundation for all other features and ensures secure access.

**Independent Test**: Verify that users can register, log in, and log out. Ensure JWT tokens are issued and validated correctly.

**Acceptance Scenarios**:

1. **Given** a new user, **When** they register with valid credentials, **Then** their account is created, and they can log in.
2. **Given** a logged-in user, **When** they log out, **Then** their session is invalidated.

---

### User Story 2 - Idea Submission (Priority: P1)

Submitters must be able to create and submit ideas with a title, description, category, and an optional file attachment.

**Why this priority**: Idea submission is the core functionality of the platform.

**Independent Test**: Verify that submitters can create ideas with all required fields and validate file uploads if provided.

**Acceptance Scenarios**:

1. **Given** a logged-in submitter, **When** they submit an idea with valid inputs and no file, **Then** the idea is saved successfully.
2. **Given** a logged-in submitter, **When** they submit an idea with valid inputs and a valid file, **Then** the idea is saved successfully.
3. **Given** an invalid file upload, **When** the submitter tries to attach it, **Then** the system rejects the file.

---

### User Story 3 - Idea Listing (Priority: P2)

Submitters can view their own ideas, while admins can view all ideas.

**Why this priority**: Idea visibility is essential for submitters and admins to track and evaluate submissions.

**Independent Test**: Verify that submitters see only their ideas and admins see all ideas.

**Acceptance Scenarios**:

1. **Given** a logged-in submitter, **When** they view their dashboard, **Then** only their ideas are displayed.
2. **Given** a logged-in admin, **When** they view the idea list, **Then** all ideas are displayed.

---

### User Story 4 - Evaluation Workflow (Priority: P2)

Admins must be able to evaluate ideas by changing their status and providing comments.

**Why this priority**: Evaluation is critical for processing and acting on submitted ideas.

**Independent Test**: Verify that admins can change idea statuses and add comments.

**Acceptance Scenarios**:

1. **Given** an idea in "submitted" status, **When** an admin changes it to "under_review," **Then** the status is updated.
2. **Given** an idea in "under_review" status, **When** an admin accepts or rejects it, **Then** the status changes, and a comment is recorded.

---

### Edge Cases

- **File Upload**:
  - Allowed types: PDF, PNG, JPG, DOCX
  - Maximum file size: 5MB
  - File is optional for submission
  - If a file is provided, it must meet validation rules
- **Authentication**:
  - Email must be unique
  - Password minimum length: 6 characters
  - No advanced password complexity required
  - JWT required for all protected routes
  - 401 for unauthenticated access
  - 403 for unauthorized role access
- **Idea Submission**:
  - Default status: "submitted"
  - Submitter cannot edit or delete idea after submission
  - Title, description, and category are required fields
  - File attachment is optional
- **Status Workflow**:
  - Valid transitions:
    - submitted → under_review
    - under_review → accepted
    - under_review → rejected
  - Only admin can change status
  - Admin must provide a comment when accepting or rejecting
  - Status transitions must be validated in backend logic
- **General**:
  - No user deletion in MVP
  - No draft saving in MVP
  - Simplicity over advanced features

## Functional Requirements *(updated)*

- **FR-001**: System MUST allow users to register, log in, and log out securely.
- **FR-002**: System MUST issue and validate JWT tokens for authentication.
- **FR-003**: Submitters MUST be able to create ideas with title, description, category, and an optional file attachment.
- **FR-004**: System MUST validate file uploads (type and size) if a file is provided.
- **FR-005**: Submitters MUST see only their own ideas.
- **FR-006**: Admins MUST see all submitted ideas.
- **FR-007**: Admins MUST be able to change idea statuses and add comments.
- **FR-008**: System MUST enforce role-based authorization for all protected routes.
- **FR-009**: System MUST validate status transitions to ensure they follow defined rules.
- **FR-010**: Admins MUST provide a comment when accepting or rejecting an idea.
- **FR-011**: System MUST set the default status of new ideas to "submitted."
- **FR-012**: Passwords MUST be hashed using bcrypt or argon2.
- **FR-013**: System MUST return a 401 error for unauthenticated access attempts.
- **FR-014**: System MUST return a 403 error for unauthorized role access attempts.
- **FR-015**: File attachment metadata MUST be stored separately from the Idea entity.

### Key Entities *(improved data model)*

- **User**: Represents submitters and admins. Attributes: email, password, role.
- **Idea**: Represents submitted ideas. Attributes: title, description, category, status, submission date.
- **FileAttachment**: Represents metadata for file attachments. Attributes: file name, file type, file size, storage path, idea ID (foreign key). File attachment is optional.
- **ReviewDecision**: Represents admin evaluations. Attributes: idea ID (foreign key), status, comment, decision date, admin ID (foreign key).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can register, log in, and log out within 2 minutes.
- **SC-002**: 95% of valid idea submissions are processed without errors.
- **SC-003**: Admins can evaluate and update idea statuses within 1 minute per idea.
- **SC-004**: System handles 100 concurrent users without performance degradation.