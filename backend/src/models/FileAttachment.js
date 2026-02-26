/**
 * FileAttachment Model - T043
 * Represents a file attached to an idea
 */

export default class FileAttachment {
  constructor(
    id,
    fileName,
    fileType,
    fileSize,
    storagePath,
    ideaId,
    createdAt = new Date().toISOString()
  ) {
    this.id = id;
    this.fileName = fileName;
    this.fileType = fileType;
    this.fileSize = fileSize;
    this.storagePath = storagePath;
    this.ideaId = ideaId;
    this.createdAt = createdAt;
  }

  /**
   * Convert to JSON (safe for API response)
   */
  toJSON() {
    return {
      id: this.id,
      fileName: this.fileName,
      fileType: this.fileType,
      fileSize: this.fileSize,
      ideaId: this.ideaId,
      createdAt: this.createdAt,
    };
  }

  /**
   * Convert raw database row to FileAttachment instance
   */
  static fromDatabase(row) {
    return new FileAttachment(
      row.id,
      row.file_name,
      row.file_type,
      row.file_size,
      row.storage_path,
      row.idea_id,
      row.created_at
    );
  }
}
