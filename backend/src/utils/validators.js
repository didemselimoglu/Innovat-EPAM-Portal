/**
 * Validation utilities for request data
 * Used for form validation and data sanitization
 */

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 * Minimum 6 characters as per spec
 */
export function isValidPassword(password) {
  if (!password || password.length < 6) {
    return false;
  }
  return true;
}

/**
 * Validate idea title
 */
export function isValidTitle(title) {
  return title && typeof title === 'string' && title.trim().length > 0;
}

/**
 * Validate idea description
 */
export function isValidDescription(description) {
  return (
    description &&
    typeof description === 'string' &&
    description.trim().length > 10
  );
}

/**
 * Validate category
 */
export function isValidCategory(category) {
  return category && typeof category === 'string' && category.trim().length > 0;
}

/**
 * Validate idea status
 */
export function isValidStatus(status) {
  const validStatuses = ['submitted', 'under_review', 'accepted', 'rejected'];
  return validStatuses.includes(status);
}

/**
 * Validate user role
 */
export function isValidRole(role) {
  const validRoles = ['submitter', 'admin'];
  return validRoles.includes(role);
}

/**
 * Validate score (1-5)
 */
export function isValidScore(score) {
  const num = Number(score);
  return Number.isInteger(num) && num >= 1 && num <= 5;
}

/**
 * Validate status transition
 * Returns true if transition is allowed
 */
export function isValidStatusTransition(currentStatus, newStatus) {
  const validTransitions = {
    submitted: ['under_review'],
    under_review: ['accepted', 'rejected'],
    accepted: [],
    rejected: [],
  };

  return (
    validTransitions[currentStatus] &&
    validTransitions[currentStatus].includes(newStatus)
  );
}

/**
 * Sanitize string input
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str.trim();
}

/**
 * Validate auth credentials
 */
export function validateAuthCredentials(email, password) {
  const errors = {};

  if (!isValidEmail(email)) {
    errors.email = 'Invalid email format';
  }

  if (!isValidPassword(password)) {
    errors.password = 'Password must be at least 6 characters';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate idea submission
 */
export function validateIdeaSubmission(data) {
  const errors = {};

  if (!isValidTitle(data.title)) {
    errors.title = 'Title is required and must not be empty';
  }

  if (!isValidDescription(data.description)) {
    errors.description = 'Description must be at least 10 characters';
  }

  if (!isValidCategory(data.category)) {
    errors.category = 'Category is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate status update
 */
export function validateStatusUpdate(currentStatus, newStatus, comment) {
  const errors = {};

  if (!isValidStatus(newStatus)) {
    errors.status = 'Invalid status value';
  } else if (!isValidStatusTransition(currentStatus, newStatus)) {
    errors.status = `Cannot transition from ${currentStatus} to ${newStatus}`;
  }

  // Comment required for rejection or acceptance
  if (['accepted', 'rejected'].includes(newStatus)) {
    if (!comment || comment.trim().length === 0) {
      errors.comment = 'Comment is required for acceptance or rejection';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export default {
  isValidEmail,
  isValidPassword,
  isValidTitle,
  isValidDescription,
  isValidCategory,
  isValidStatus,
  isValidRole,
  isValidScore,
  isValidStatusTransition,
  sanitizeString,
  validateAuthCredentials,
  validateIdeaSubmission,
  validateStatusUpdate,
};
