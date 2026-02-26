# Updated Implementation Plan: InnovatEPAM Portal

## Overview
This implementation plan outlines the step-by-step process to build the InnovatEPAM Portal, covering all features end-to-end in a sequential backlog. The architecture is designed to be simple, extensible, and maintainable.

### Tech Stack
- **Backend**: Node.js, Express, SQLite, Multer, Jest
- **Frontend**: React, Vite, TailwindCSS, shadcn/ui, React Router
- **Testing**: Jest for backend unit and integration tests

---

## Folder Structure
```
innovat-epam-portal/
├── client/                # Frontend
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── routes/       # React Router configuration
│   │   ├── styles/       # TailwindCSS styles
│   │   └── utils/        # Utility functions
│   ├── public/           # Static assets
│   └── vite.config.js    # Vite configuration
├── server/                # Backend
│   ├── src/
│   │   ├── controllers/  # Express route handlers
│   │   ├── services/     # Business logic
│   │   ├── repositories/ # Database access
│   │   ├── middlewares/  # Authentication, validation
│   │   ├── models/       # Data models (SQLite tables)
│   │   ├── routes/       # API routes
│   │   └── app.js        # Express app setup
│   └── tests/            # Jest tests
└── README.md             # Quickstart instructions
```

---

## Data Model
### Tables/Entities
1. **User**:
   - `id` (PK)
   - `email` (unique)
   - `password` (hashed)
   - `role` (submitter/admin)

2. **Idea**:
   - `id` (PK)
   - `title`
   - `description`
   - `category`
   - `status` (submitted, under_review, accepted, rejected)
   - `submitter_id` (FK to User)
   - `submission_date`

3. **FileAttachment**:
   - `id` (PK)
   - `file_name`
   - `file_type`
   - `file_size`
   - `storage_path`
   - `idea_id` (FK to Idea)

4. **ReviewDecision**:
   - `id` (PK)
   - `idea_id` (FK to Idea)
   - `status`
   - `comment`
   - `decision_date`
   - `admin_id` (FK to User)

5. **Draft**:
   - `id` (PK)
   - `title`
   - `description`
   - `category`
   - `submitter_id` (FK to User)
   - `last_edited`

6. **Score**:
   - `id` (PK)
   - `idea_id` (FK to Idea)
   - `reviewer_id` (FK to User)
   - `score` (1–5)

---

## API Contract
### Endpoints
1. **Authentication**:
   - `POST /auth/register`: Register a new user
   - `POST /auth/login`: Log in and receive JWT
   - `POST /auth/logout`: Log out

2. **Idea Submission**:
   - `POST /ideas`: Submit a new idea (optional file attachment)
   - `GET /ideas`: List ideas (submitter sees own, admin sees all)

3. **Evaluation Workflow**:
   - `PATCH /ideas/:id/status`: Update idea status (admin only, requires comment)

4. **Draft Management**:
   - `POST /drafts`: Save a draft
   - `GET /drafts`: List drafts
   - `PATCH /drafts/:id`: Update a draft

5. **Scoring System**:
   - `POST /ideas/:id/score`: Submit a score for an idea
   - `GET /ideas/:id/scores`: View scores for an idea

---

## Backlog
### Step-by-Step Build Order
1. **Authentication**:
   - Implement `User` model and authentication endpoints.
   - Add JWT-based authentication middleware.
   - Write Jest tests for registration, login, and role-based authorization.

2. **Idea Submission**:
   - Implement `Idea` and `FileAttachment` models.
   - Create endpoints for idea submission and listing.
   - Add Multer for file uploads.
   - Write Jest tests for idea submission and file validation.

3. **Idea Listing**:
   - Implement role-based filtering (submitter sees own, admin sees all).
   - Write Jest tests for listing logic.

4. **Basic Evaluation Workflow**:
   - Implement `ReviewDecision` model.
   - Create endpoint for status transitions.
   - Add validation for status transitions and required comments.
   - Write Jest tests for workflow transitions.

5. **Smart Submission Forms**:
   - Update frontend to support dynamic fields based on category.
   - Add backend validation for dynamic fields.

6. **Multi-Media Support**:
   - Extend `FileAttachment` model to support multiple files.
   - Update submission endpoint to handle multiple file uploads.

7. **Draft Management**:
   - Implement `Draft` model and endpoints.
   - Write Jest tests for draft saving and updating.

8. **Multi-Stage Review Workflow**:
   - Extend `ReviewDecision` model to support configurable stages.
   - Update evaluation endpoint to handle multi-stage workflows.

9. **Blind Review Mode**:
   - Add anonymization logic to hide submitter details from reviewers.
   - Write Jest tests for blind review logic.

10. **Scoring System**:
    - Implement `Score` model and endpoints.
    - Write Jest tests for scoring validation and aggregation.

---

## Quickstart
### Backend
1. Navigate to `server/`.
2. Run `npm install`.
3. Start the server: `npm start`.

### Frontend
1. Navigate to `client/`.
2. Run `npm install`.
3. Start the development server: `npm run dev`.

---

This plan ensures a structured and incremental approach to building the InnovatEPAM Portal, covering all features in the specified order.