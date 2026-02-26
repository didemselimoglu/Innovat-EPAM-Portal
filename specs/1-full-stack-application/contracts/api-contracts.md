# API Contracts

## Authentication

### POST /auth/register
- **Description**: Register a new user.
- **Request Body**:
  ```json
  {
    "email": "string",
    "password": "string",
    "role": "submitter" | "admin"
  }
  ```
- **Response**:
  - `201 Created`
  ```json
  {
    "id": "number",
    "email": "string",
    "role": "string"
  }
  ```

### POST /auth/login
- **Description**: Log in and receive JWT.
- **Request Body**:
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Response**:
  - `200 OK`
  ```json
  {
    "token": "string"
  }
  ```

### POST /auth/logout
- **Description**: Log out.
- **Response**:
  - `204 No Content`

---

## Idea Submission

### POST /ideas
- **Description**: Submit a new idea (optional file attachment).
- **Request Body**:
  ```json
  {
    "title": "string",
    "description": "string",
    "category": "string",
    "files": ["file"]
  }
  ```
- **Response**:
  - `201 Created`
  ```json
  {
    "id": "number",
    "title": "string",
    "description": "string",
    "category": "string",
    "status": "submitted"
  }
  ```

### GET /ideas
- **Description**: List ideas (submitter sees own, admin sees all).
- **Response**:
  - `200 OK`
  ```json
  [
    {
      "id": "number",
      "title": "string",
      "description": "string",
      "category": "string",
      "status": "string"
    }
  ]
  ```

---

## Evaluation Workflow

### PATCH /ideas/:id/status
- **Description**: Update idea status (admin only, requires comment).
- **Request Body**:
  ```json
  {
    "status": "under_review" | "accepted" | "rejected",
    "comment": "string"
  }
  ```
- **Response**:
  - `200 OK`
  ```json
  {
    "id": "number",
    "status": "string",
    "comment": "string"
  }
  ```

---

## Draft Management

### POST /drafts
- **Description**: Save a draft.
- **Request Body**:
  ```json
  {
    "title": "string",
    "description": "string",
    "category": "string"
  }
  ```
- **Response**:
  - `201 Created`
  ```json
  {
    "id": "number",
    "title": "string",
    "description": "string",
    "category": "string"
  }
  ```

### GET /drafts
- **Description**: List drafts.
- **Response**:
  - `200 OK`
  ```json
  [
    {
      "id": "number",
      "title": "string",
      "description": "string",
      "category": "string"
    }
  ]
  ```

### PATCH /drafts/:id
- **Description**: Update a draft.
- **Request Body**:
  ```json
  {
    "title": "string",
    "description": "string",
    "category": "string"
  }
  ```
- **Response**:
  - `200 OK`
  ```json
  {
    "id": "number",
    "title": "string",
    "description": "string",
    "category": "string"
  }
  ```