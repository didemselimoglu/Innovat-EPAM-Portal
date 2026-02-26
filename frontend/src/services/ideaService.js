/**
 * Idea Service - Frontend T052
 * API calls for idea submission and listing
 */

import api from './api.js';

class IdeaService {
  /**
   * Submit a new idea with optional file attachment
   * Expects FormData with: title, description, category, [file]
   */
  async submitIdea(formData) {
    try {
      console.log('📝 Submitting idea to API...');
      const response = await api.post('/ideas', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('✅ Idea submitted successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Submission error:', error);
      throw error.response?.data || { error: 'Failed to submit idea' };
    }
  }

  /**
   * Get ideas list (role-based filtering)
   * Submitters see only their own ideas
   * Admins see all submitted ideas
   */
  async getIdeas(limit = 50, offset = 0) {
    try {
      console.log('📋 Fetching ideas list...');
      const response = await api.get('/ideas', {
        params: { limit, offset },
      });
      console.log('✅ Ideas fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Fetch error:', error);
      throw error.response?.data || { error: 'Failed to fetch ideas' };
    }
  }

  /**
   * Get idea details
   */
  async getIdeaById(ideaId) {
    try {
      console.log(`📖 Fetching idea #${ideaId}...`);
      const response = await api.get(`/ideas/${ideaId}`);
      console.log('✅ Idea detail fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Fetch error:', error);
      throw error.response?.data || { error: 'Failed to fetch idea' };
    }
  }

  /**
   * Update idea status (admin only) - T079
   * Requires: status, comment
   */
  async updateIdeaStatus(ideaId, status, comment) {
    try {
      console.log(`🔄 Updating idea #${ideaId} to ${status}...`);
      const response = await api.patch(`/ideas/${ideaId}/status`, {
        status,
        comment,
      });
      console.log('✅ Idea status updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Update error:', error);
      const errorMessage = error.response?.data?.error || 'Failed to update idea';
      throw new Error(errorMessage);
    }
  }

  /**
   * Get allowed status transitions for an idea (admin only) - T079
   * Returns array of valid next statuses for the given idea
   */
  async getAllowedStatusTransitions(ideaId) {
    try {
      console.log(`🔄 Fetching allowed transitions for idea #${ideaId}...`);
      const response = await api.get(`/ideas/${ideaId}/status-transitions`);
      console.log('✅ Allowed transitions fetched:', response.data);
      return response.data.allowedTransitions || [];
    } catch (error) {
      console.error('❌ Fetch transitions error:', error);
      const errorMessage = error.response?.data?.error || 'Failed to fetch allowed transitions';
      throw new Error(errorMessage);
    }
  }
}

export default new IdeaService();
