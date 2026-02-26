/**
 * User Model - T026
 * Represents a user in the system (submitter or admin)
 */

export default class User {
  constructor(id, email, password, role = 'submitter', createdAt = null) {
    this.id = id;
    this.email = email;
    this.password = password;
    this.role = role;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /**
   * Returns user data without sensitive information (password)
   * Used for API responses
   */
  toJSON() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }

  /**
   * Returns authenticated user response with user data (no password)
   * Used after successful login/registration
   */
  toAuthResponse() {
    return {
      id: this.id,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
    };
  }
}
