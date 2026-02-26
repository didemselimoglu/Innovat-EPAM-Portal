-- InnovatEPAM Portal Database Schema
-- SQLite3 initialization script

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT CHECK(role IN ('submitter', 'admin')) NOT NULL DEFAULT 'submitter',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Ideas Table
CREATE TABLE IF NOT EXISTS ideas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT CHECK(status IN ('submitted', 'under_review', 'accepted', 'rejected')) NOT NULL DEFAULT 'submitted',
  submitter_id INTEGER NOT NULL,
  submission_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submitter_id) REFERENCES users(id) ON DELETE CASCADE
);

-- File Attachments Table
CREATE TABLE IF NOT EXISTS file_attachments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  storage_path TEXT NOT NULL,
  idea_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE
);

-- Review Decisions Table
CREATE TABLE IF NOT EXISTS review_decisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idea_id INTEGER NOT NULL,
  status TEXT CHECK(status IN ('under_review', 'accepted', 'rejected')) NOT NULL,
  comment TEXT NOT NULL,
  decision_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  admin_id INTEGER NOT NULL,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- Scores Table (for multi-reviewer scoring)
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idea_id INTEGER NOT NULL,
  reviewer_id INTEGER NOT NULL,
  score INTEGER CHECK(score BETWEEN 1 AND 5) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(idea_id, reviewer_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_ideas_submitter_id ON ideas(submitter_id);
CREATE INDEX IF NOT EXISTS idx_ideas_status ON ideas(status);
CREATE INDEX IF NOT EXISTS idx_file_attachments_idea_id ON file_attachments(idea_id);
CREATE INDEX IF NOT EXISTS idx_review_decisions_idea_id ON review_decisions(idea_id);
CREATE INDEX IF NOT EXISTS idx_scores_idea_id ON scores(idea_id);
CREATE INDEX IF NOT EXISTS idx_scores_reviewer_id ON scores(reviewer_id);
