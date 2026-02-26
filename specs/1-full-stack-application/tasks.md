# Tasks: InnovatEPAM Portal - Full Stack Application (LEAN MVP)

**Input**: Design documents from `/specs/1-full-stack-application/`  
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, contracts/api-contracts.md ✅  
**Tech Stack**: Node.js, Express, SQLite, Multer, Jest (backend) | React, Vite, TailwindCSS (frontend)

**Strategy**: Lean 1-day MVP with optional file attachments. 85 tasks total, 4 minimal optional tests.

**Tests**: Tests are OPTIONAL. Include 4 minimal tests (auth + status transitions) if team requests TDD.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for both backend and frontend

- [ ] T001 Initialize project directories: `backend/`, `frontend/`, and root configuration files
- [ ] T002 [P] Setup backend Node.js project with Express dependencies in `backend/package.json`
- [ ] T003 [P] Setup frontend React + Vite project in `frontend/package.json`
- [ ] T004 [P] Configure SQLite database file and connection in `backend/src/config/database.js`
- [ ] T005 [P] Setup TypeScript/JavaScript configuration files (tsconfig.json, .eslintrc, .prettierrc)
- [ ] T006 [P] Create root README.md with quickstart instructions for both frontend and backend
- [ ] T007 Create .env.example with required environment variables (JWT_SECRET, DATABASE_URL, PORT, etc.)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T008 Setup SQLite schema and database initialization script in `backend/src/migrations/init.sql`
- [ ] T009 [P] Create database service/wrapper in `backend/src/services/database.js`
- [ ] T010 [P] Implement JWT authentication middleware in `backend/src/middlewares/auth.js`
- [ ] T011 [P] Implement role-based authorization middleware in `backend/src/middlewares/authorize.js`
- [ ] T012 [P] Setup Express app with middleware stack in `backend/src/app.js`
- [ ] T013 [P] Configure Multer for file uploads in `backend/src/config/multer.js`
- [ ] T014 [P] Create validation utilities in `backend/src/utils/validators.js`
- [ ] T015 [P] Create error handling middleware and utilities in `backend/src/middlewares/errorHandler.js`
- [ ] T016 [P] Setup CORS and security headers in `backend/src/app.js`
- [ ] T017 [P] Setup basic logger for errors in `backend/src/utils/logger.js`
- [ ] T018 [P] Configure frontend API client/service in `frontend/src/services/api.js`
- [ ] T019 [P] Setup React Router configuration in `frontend/src/routes/index.js`
- [ ] T020 [P] Create basic layout component in `frontend/src/components/Layout.jsx`
- [ ] T021 [P] Setup TailwindCSS configuration in `frontend/`
- [ ] T022 Create basic global styles in `frontend/src/styles/globals.css`

**Checkpoint**: Foundation ready - all middleware, routes, and basic infrastructure in place

---

## Phase 3: User Story 1 - Authentication (Priority: P1) 🎯 MVP

**Goal**: Enable users (submitters and admins) to register, log in, and log out securely using JWT token-based authentication.

**Independent Test**: 
- Verify new users can register with valid email and password
- Verify registered users can log in and receive JWT token
- Verify logged-in users can view protected routes
- Verify logged-out users cannot access protected routes

### Tests for User Story 1 (OPTIONAL) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T025 [US1] Create authentication tests in `backend/tests/auth.test.js` (register, login, JWT validation)

### Implementation for User Story 1

**Backend - Models & Repositories**

- [ ] T026 [P] [US1] Create User model with schema definition in `backend/src/models/User.js`
- [ ] T027 [P] [US1] Create User repository with CRUD operations in `backend/src/repositories/UserRepository.js`

**Backend - Services**

- [ ] T028 [US1] Implement AuthService with register, login, logout methods in `backend/src/services/AuthService.js`
- [ ] T029 [US1] Add password hashing and JWT token generation to AuthService in `backend/src/services/AuthService.js`

**Backend - Controllers & Routes**

- [ ] T030 [US1] Create auth controller with register/login/logout handlers in `backend/src/controllers/authController.js`
- [ ] T031 [US1] Create auth routes in `backend/src/routes/authRoutes.js` (POST /auth/register, POST /auth/login, POST /auth/logout)
- [ ] T032 [US1] Register auth routes in `backend/src/app.js`

**Frontend - UI Components**

- [ ] T033 [P] [US1] Create Login page component in `frontend/src/pages/Login.jsx`
- [ ] T034 [P] [US1] Create Register page component in `frontend/src/pages/Register.jsx`
- [ ] T035 [P] [US1] Create Navbar component with logout button in `frontend/src/components/Navbar.jsx`

**Frontend - Services & Context**

- [ ] T036 [P] [US1] Create AuthContext for global auth state in `frontend/src/context/AuthContext.jsx`
- [ ] T037 [P] [US1] Create authentication service in `frontend/src/services/authService.js`
- [ ] T038 [US1] Create Protected Route component in `frontend/src/components/ProtectedRoute.jsx`

**Frontend - Integration**

- [ ] T039 [US1] Integrate auth routes into main router in `frontend/src/routes/index.js`
- [ ] T040 [US1] Add login/register forms with validation in frontend components

**Checkpoint**: User Story 1 is complete - users can register, login, and access protected routes

---

## Phase 4: User Story 2 - Idea Submission (Priority: P1) 🎯

**Goal**: Enable submitters to create and submit innovation ideas with title, description, category, and optional file attachment.

**Independent Test**:
- Verify authenticated submitters can create ideas with required fields (title, description, category)
- Verify optional file attachments are validated only when provided (type and size)
- Verify ideas are saved with or without file attachments
- Verify unauthenticated users cannot submit ideas

### Tests for User Story 2 (OPTIONAL) ⚠️

- [ ] T041 [US2] Create idea submission tests in `backend/tests/ideas.test.js` (submit with/without file, validation)

### Implementation for User Story 2

**Backend - Models & Repositories**

- [ ] T042 [P] [US2] Create Idea model with schema definition in `backend/src/models/Idea.js`
- [ ] T043 [P] [US2] Create FileAttachment model with schema definition in `backend/src/models/FileAttachment.js`
- [ ] T044 [P] [US2] Create Idea repository in `backend/src/repositories/IdeaRepository.js`

**Backend - Services**

- [ ] T045 [US2] Implement IdeaService for idea creation with optional file attachment in `backend/src/services/IdeaService.js`
- [ ] T046 [US2] Add optional file validation (type, size) to IdeaService - only runs if file provided

**Backend - Controllers & Routes**

- [ ] T047 [US2] Create ideas controller with submit/create handler in `backend/src/controllers/ideasController.js`
- [ ] T048 [US2] Create ideas routes in `backend/src/routes/ideasRoutes.js` (POST /ideas with optional file upload)
- [ ] T049 [US2] Register ideas routes in `backend/src/app.js`

**Frontend - UI Components**

- [ ] T050 [P] [US2] Create Idea Submission form page in `frontend/src/pages/SubmitIdea.jsx`
- [ ] T051 [P] [US2] Create optional File Upload component in `frontend/src/components/FileUpload.jsx`

**Frontend - Services**

- [ ] T052 [P] [US2] Create idea service in `frontend/src/services/ideaService.js`

**Frontend - Integration**

- [ ] T053 [US2] Integrate idea submission route into router in `frontend/src/routes/index.js`
- [ ] T054 [US2] Add navigation link to idea submission page from navbar

**Checkpoint**: User Story 2 is complete - submitters can create and submit ideas with optional file attachments

---

## Phase 5: User Story 3 - Idea Listing (Priority: P2)

**Goal**: Enable submitters to view only their own ideas and admins to view all submitted ideas with proper role-based filtering.

**Independent Test**:
- Verify submitters see only their own submitted ideas
- Verify admins can see all submitted ideas
- Verify unauthenticated users cannot access idea lists
- Verify idea metadata (title, description, status) is displayed correctly

### Tests for User Story 3 (OPTIONAL) ⚠️

- [ ] T055 [US3] Create idea listing tests in `backend/tests/listing.test.js` (role-based filtering)

### Implementation for User Story 3

**Backend - Services**

- [ ] T056 [US3] Implement role-based filtering in IdeaService for listing in `backend/src/services/IdeaService.js`
- [ ] T057 [US3] Add get idea detail method to IdeaService in `backend/src/services/IdeaService.js`

**Backend - Controllers & Routes**

- [ ] T058 [US3] Add GET /ideas endpoint to ideas controller in `backend/src/controllers/ideasController.js`
- [ ] T059 [US3] Add GET /ideas/:id endpoint to ideas controller in `backend/src/controllers/ideasController.js`
- [ ] T060 [US3] Update ideas routes in `backend/src/routes/ideasRoutes.js`

**Frontend - UI Components**

- [ ] T061 [P] [US3] Create Ideas List page in `frontend/src/pages/IdeasList.jsx`
- [ ] T062 [P] [US3] Create Idea Card component in `frontend/src/components/IdeaCard.jsx`
- [ ] T063 [P] [US3] Create Idea Detail page in `frontend/src/pages/IdeaDetail.jsx`

**Frontend - Services**

- [ ] T064 [P] [US3] Add getIdeas and getIdeaDetail methods to ideaService in `frontend/src/services/ideaService.js`

**Frontend - Integration**

- [ ] T065 [US3] Integrate idea list routes into router in `frontend/src/routes/index.js`
- [ ] T066 [US3] Add navigation to ideas list from navbar
- [ ] T067 [US3] Create dashboard page that shows idea list based on user role

**Checkpoint**: User Story 3 is complete - submitters and admins can view ideas with proper role-based access

---

## Phase 6: User Story 4 - Evaluation Workflow (Priority: P2)

**Goal**: Enable admins to evaluate ideas by changing their status (submitted → under_review → accepted/rejected) and providing mandatory comments for decisions.

**Independent Test**:
- Verify admins can change idea status through valid transitions
- Verify status change requires a comment
- Verify only admins can change idea status
- Verify status transitions follow defined rules (submitted → under_review → accepted/rejected)
- Verify submitters cannot change idea status

### Tests for User Story 4 (OPTIONAL) ⚠️

- [ ] T068 [US4] Create status transition tests in `backend/tests/evaluation.test.js` (valid/invalid transitions, required comments)

### Implementation for User Story 4

**Backend - Models & Repositories**

- [ ] T069 [P] [US4] Create ReviewDecision model in `backend/src/models/ReviewDecision.js`

**Backend - Services**

- [ ] T070 [US4] Implement status validation and transition logic in IdeaService in `backend/src/services/IdeaService.js`
- [ ] T071 [US4] Create ReviewService for handling evaluations and comments in `backend/src/services/ReviewService.js`

**Backend - Controllers & Routes**

- [ ] T072 [US4] Create evaluation endpoint PATCH /ideas/:id/status in `backend/src/controllers/ideasController.js`
- [ ] T073 [US4] Add admin-only authorization to evaluation endpoint
- [ ] T074 [US4] Update ideas routes with evaluation endpoint in `backend/src/routes/ideasRoutes.js`

**Frontend - UI Components**

- [ ] T075 [P] [US4] Create Evaluation Panel component in `frontend/src/components/EvaluationPanel.jsx`
- [ ] T076 [P] [US4] Create status dropdown with valid transitions in evaluation panel
- [ ] T077 [P] [US4] Create comment input field in evaluation panel
- [ ] T078 [US4] Update Idea Detail page to show evaluation panel for admins in `frontend/src/pages/IdeaDetail.jsx`

**Frontend - Services**

- [ ] T079 [P] [US4] Add updateIdeaStatus method to ideaService in `frontend/src/services/ideaService.js`

**Frontend - Integration**

- [ ] T080 [US4] Integrate evaluation functionality into idea detail page
- [ ] T081 [US4] Add role-based conditional rendering for evaluation panel

**Checkpoint**: User Story 4 is complete - admins can evaluate and track idea status through the workflow

---

## Phase 7: Error Handling & Basic Polish

**Purpose**: Essential error handling across all endpoints

- [ ] T082 Add error handling middleware for all endpoints in `backend/src/middlewares/errorHandler.js`
- [ ] T083 Add input validation error messages for user feedback
- [ ] T084 Test all error scenarios (400, 401, 403, 500) manually
- [ ] T085 Verify API returns consistent error format across all endpoints

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
  - ⚠️ **CRITICAL**: Must be 100% complete before starting ANY user story work
- **User Story 1 (Phase 3)**: Depends on Phase 2 - BLOCKS User Stories 2, 3, 4
- **User Story 2 (Phase 4)**: Depends on Phase 2 + User Story 1 - BLOCKS User Stories 3, 4
- **User Story 3 & 4 (Phase 5-6)**: Depend on User Story 2 completion
- **Error Handling (Phase 7)**: Final cleanup after all stories complete

### User Story Dependencies

**User Story 1 (Authentication - P1)**:
- Depends on: Phase 2 Foundational
- Blocks: User Stories 2, 3, 4 (all other stories need authenticated users)
- Parallel opportunities within story: Login & Register pages can be implemented in parallel

**User Story 2 (Idea Submission - P1)**:
- Depends on: Phase 2 Foundational + User Story 1 (needs authenticated submitters)
- Blocks: User Stories 3, 4 (need ideas to exist)
- Parallel opportunities within story: Models, repositories, frontend components can start in parallel after services defined

**User Story 3 (Idea Listing - P2)**:
- Depends on: Phase 2 Foundational + User Story 2 (needs ideas to list)
- No hard blocks, but more useful after User Story 2 complete
- Parallel opportunities within story: UI components and frontend service can be built in parallel

**User Story 4 (Evaluation Workflow - P2)**:
- Depends on: Phase 2 Foundational + User Story 2 (needs ideas to evaluate)
- No hard blocks, but more useful after User Stories 2 & 3 complete
- Parallel opportunities within story: Models, repositories, and evaluation service can start in parallel

### Within Each User Story

1. Write tests (if included) and ensure they FAIL
2. Create models before repositories
3. Create repositories before services
4. Create services before controllers
5. Create controllers before routes
6. Create backend routes before frontend integration
7. Create frontend UI before frontend services
8. Create services before integration

### Parallel Opportunities

**Phase 1 Setup** (all marked [P]):
- Backend project ↔ Frontend project ↔ Database config ↔ Config files (fully parallel)

**Phase 2 Foundational** (11 of 15 marked [P]):
- Auth middleware ↔ File upload config ↔ Validators ↔ Frontend router/styles (fully parallel)

**User Story 1**:
- Backend: User model + repository (parallel) → Service → Controller → Routes
- Frontend: Login page + Register page + Auth context (parallel after backend service interface known)

**User Story 2**:
- Backend: Idea + FileAttachment models (parallel) → Repositories (parallel) → Service → Controller → Routes
- Frontend: Submission form + File upload + Service (parallel after backend interface known)

**User Story 3**:
- Backend: Role-based filtering in service → Listing endpoint
- Frontend: Ideas list + Idea card + Detail page components (parallel) → Service integration

**User Story 4**:
- Backend: ReviewDecision model → Repository → Review service → Evaluation endpoint
- Frontend: Evaluation panel component → Integration into detail page

---

## Parallel Example: User Story 1 Implementation

```bash
# After Foundational phase completes, implement US1 in parallel:

## Backend (Sequential flow)
- T026: Create User model
- T027: Create User repository
- T028: Implement AuthService (register, login, logout)
- T029: Add hashing and JWT to AuthService
- T030: Create auth controller
- T031: Create auth routes
- T032: Register routes in app.js

## Frontend (Parallel where possible, then sequential integration)
- T033, T034, T035: Login page + Register page + Navbar (parallel)
- T036, T037: AuthContext + auth service (parallel)
- T038, T039, T040: ProtectedRoute + integrate into router + forms
```

---

## Implementation Strategy

### LEAN MVP - 1 Day Implementation Path

**Prerequisites**: Team of 2-3 experienced developers

1. **Phase 1 Setup** (1 hour)
   - Project structure + install dependencies
   - All 7 setup tasks can run in parallel

2. **Phase 2 Foundational** (2 hours)
   - Database schema + middleware infrastructure
   - 11 of 15 tasks marked [P] can run in parallel
   - **Checkpoint**: All infrastructure ready

3. **Phase 3 User Story 1 - Authentication** (2 hours)
   - Backend: User model → AuthService → Auth endpoints
   - Frontend: Login/Register pages → AuthContext → Routes
   - All [P] tasks can run in parallel within phase
   - Test: Users can register → login → access protected pages

4. **Phase 4 User Story 2 - Idea Submission** (2.5 hours)
   - Backend: Idea models → IdeaService → Submission endpoint (optional file)
   - Frontend: Submission form → Optional file upload
   - Test: Submitters can create ideas with/without files
   - ✅ **MVP COMPLETE HERE** - Core platform works

5. **Phase 5 User Story 3 - Listing** (1.5 hours - bonus feature)
   - Role-based filtering + UI display
   - Optional: Include if time permits

6. **Phase 6 User Story 4 - Evaluation** (1.5 hours - bonus feature)
   - Status transitions + admin evaluation UI
   - Optional: Include if time permits

7. **Phase 7 Error Handling** (30 minutes)
   - Basic error middleware
   - Test error scenarios

**Total Elapsed Time**: ~7-12 hours depending on parallelization and team size

### Single Developer Path

1. Complete Phases 1-2 (3 hours)
2. Complete Phase 3 (2 hours) → MVP hits auth
3. Complete Phase 4 (2.5 hours) → MVP complete
4. Add Phase 5 listing (1.5 hours)
5. Add Phase 6 evaluation (1.5 hours) 
6. Phase 7 error handling (30 mins)

**Total**: ~11 hours for complete system

### Team Parallel Path (Recommended for 1-day target)

After Phase 2 Foundational (everyone):
- Developer A: Phase 3 (US1 Auth) + Phase 5 (US3 Listing)
- Developer B: Phase 4 (US2 Submission) + Phase 6 (US4 Evaluation)
- Then everyone: Phase 7 Error handling + QA

**Achieves**: Full 4-story system + error handling in 1 day

---

## Validation Checkpoints

✅ **After Phase 1** (1 hour): Project structure created, dependencies installed, ready for development

✅ **After Phase 2** (3 hours): All infrastructure in place, database schema created, middleware stack ready

✅ **After Phase 3** (5 hours): Users can register → login → access protected routes (test independently)

✅ **After Phase 4** (7.5 hours): Submitters can create ideas with optional file attachments - **MVP COMPLETE**

✅ **After Phase 5** (9 hours): Submitters see own ideas, admins see all ideas (test independently)

✅ **After Phase 6** (10.5 hours): Complete innovation workflow from submission to evaluation (full integration test)

✅ **After Phase 7** (11 hours): Production-ready with error handling across all endpoints

---

## Notes

- [P] = Different files with no dependencies - can absolutely run in parallel
- [Story] = Maps task to specific user story (US1, US2, US3, US4) for traceability
- **LEAN MVP**: 85 total tasks, 4 optional minimal tests (auth + status transitions only)
- Each user story should be independently completable and testable
- Foundational phase MUST complete before any story work begins
- Authentication (US1) must complete before other stories due to permissioning dependencies
- File attachments are OPTIONAL - validation only runs if file is provided
- Commit after each substantial task or logical group (2-3 tasks)
- Use branch naming: `feature/[user-story]/[task-description]`
- Stop at any checkpoint to validate story independently before proceeding
- Avoid merging cross-story dependencies that break independence
- File paths assume structure from plan.md: `backend/src/` and `frontend/src/` layouts
- No CI/CD pipeline or documentation tasks - focus on 1-day MVP implementation
