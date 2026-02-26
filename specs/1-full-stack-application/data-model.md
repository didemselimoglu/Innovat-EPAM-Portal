# Data Model

## Tables/Entities

### User
- `id` (PK)
- `email` (unique)
- `password` (hashed)
- `role` (submitter/admin)

### Idea
- `id` (PK)
- `title`
- `description`
- `category`
- `status` (submitted, under_review, accepted, rejected)
- `submitter_id` (FK to User)
- `submission_date`

### FileAttachment
- `id` (PK)
- `file_name`
- `file_type`
- `file_size`
- `storage_path`
- `idea_id` (FK to Idea)

### ReviewDecision
- `id` (PK)
- `idea_id` (FK to Idea)
- `status`
- `comment`
- `decision_date`
- `admin_id` (FK to User)

### Draft
- `id` (PK)
- `title`
- `description`
- `category`
- `submitter_id` (FK to User)
- `last_edited`

### Score
- `id` (PK)
- `idea_id` (FK to Idea)
- `reviewer_id` (FK to User)
- `score` (1–5)

---

## Relationships

- **User** ↔ **Idea**: One-to-Many (a user can submit multiple ideas).
- **Idea** ↔ **FileAttachment**: One-to-Many (an idea can have multiple file attachments).
- **Idea** ↔ **ReviewDecision**: One-to-Many (an idea can have multiple review decisions for multi-stage workflows).
- **Idea** ↔ **Score**: One-to-Many (an idea can have multiple scores from different reviewers).
- **User** ↔ **Draft**: One-to-Many (a user can save multiple drafts).