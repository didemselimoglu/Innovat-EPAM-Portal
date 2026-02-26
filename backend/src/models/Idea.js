/**
 * Idea Model - T042
 * Represents an innovation idea submitted by a user
 */

export default class Idea {
  constructor(
    id,
    title,
    description,
    category,
    status = 'submitted',
    submitterId,
    submissionDate = new Date().toISOString(),
    updatedAt = new Date().toISOString()
  ) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.category = category;
    this.status = status;
    this.submitterId = submitterId;
    this.submissionDate = submissionDate;
    this.updatedAt = updatedAt;
    this.hasAttachment = false;
  }

  /**
   * Convert to JSON (safe for API response)
   * Excludes internal data
   */
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      category: this.category,
      status: this.status,
      submitterId: this.submitterId,
      submissionDate: this.submissionDate,
      updatedAt: this.updatedAt,
      hasAttachment: this.hasAttachment,
    };
  }

  /**
   * Convert raw database row to Idea instance
   */
  static fromDatabase(row) {
    return new Idea(
      row.id,
      row.title,
      row.description,
      row.category,
      row.status,
      row.submitter_id,
      row.submission_date,
      row.updated_at
    );
  }
}
