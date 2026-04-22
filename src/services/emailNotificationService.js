import { supabase } from '../lib/supabase';

class EmailNotificationService {
  /**
   * Send email notification using Supabase Edge Function
   * @param {string} templateKey - Email template key from email_templates table
   * @param {string} recipientEmail - Recipient email address
   * @param {string} recipientName - Recipient name
   * @param {object} variables - Template variables to replace
   * @returns {Promise<object>} Response from edge function
   */
  async sendEmail(templateKey, recipientEmail, recipientName, variables = {}) {
    try {
      const { data, error } = await supabase?.functions?.invoke('send-notification-email', {
        body: {
          templateKey,
          recipientEmail,
          recipientName,
          variables
        }
      });

      if (error) {
        console.warn('Email service unavailable:', error?.message || error);
        // Return graceful response instead of throwing
        return { 
          success: false, 
          error: 'Email service temporarily unavailable',
          details: error?.message || 'Configuration required'
        };
      }

      return data;
    } catch (error) {
      console.warn('Email notification failed (non-critical):', error?.message || error);
      // Return graceful response instead of throwing
      return { 
        success: false, 
        error: 'Email service temporarily unavailable',
        details: error?.message || 'Service error'
      };
    }
  }

  /**
   * Check if user has email notifications enabled
   * @param {string} userId - User ID
   * @param {string} notificationType - Type of notification to check
   * @returns {Promise<boolean>} Whether email notifications are enabled
   */
  async isEmailNotificationEnabled(userId, notificationType) {
    try {
      const { data, error } = await supabase?.from('user_notification_preferences')?.select('email_notifications, connection_requests, event_reminders')?.eq('user_id', userId)?.maybeSingle();

      if (error) {
        console.error('Error checking notification preferences:', error);
        return true; // Default to enabled if error
      }

      if (!data?.email_notifications) {
        return false;
      }

      // Check specific notification type
      switch (notificationType) {
        case 'connection_request': case'connection_accepted':
          return data?.connection_requests || false;
        case 'event_registration': case'event_reminder':
          return data?.event_reminders || false;
        default:
          return true;
      }
    } catch (error) {
      console.error('Error checking email preferences:', error);
      return true; // Default to enabled if error
    }
  }

  /**
   * Send welcome email to new user
   * @param {string} userEmail - User email
   * @param {string} userName - User name
   * @returns {Promise<object>} Response
   */
  async sendWelcomeEmail(userEmail, userName) {
    const variables = {
      user_name: userName,
      site_name: 'J4E - Jobs for Everyone'
    };

    return this.sendEmail('welcome_email', userEmail, userName, variables);
  }

  /**
   * Send connection request notification
   * @param {object} params - Connection request parameters
   * @returns {Promise<object>} Response
   */
  async sendConnectionRequest({ receiverId, requesterName, requesterProfileUrl, receiverEmail, receiverName, message, acceptUrl }) {
    const enabled = await this.isEmailNotificationEnabled(receiverId, 'connection_request');
    if (!enabled) {
      console.log('Email notifications disabled for user');
      return { success: false, reason: 'notifications_disabled' };
    }

    const variables = {
      user_name: receiverName,
      requester_name: requesterName,
      message: message || '',
      accept_url: acceptUrl,
      profile_url: requesterProfileUrl
    };

    return this.sendEmail('connection_request', receiverEmail, receiverName, variables);
  }

  /**
   * Send connection accepted notification
   * @param {object} params - Connection accepted parameters
   * @returns {Promise<object>} Response
   */
  async sendConnectionAccepted({ connectorName, connectorProfileUrl, requesterEmail, requesterName }) {
    const variables = {
      user_name: requesterName,
      connector_name: connectorName,
      profile_url: connectorProfileUrl
    };

    return this.sendEmail('connection_accepted', requesterEmail, requesterName, variables);
  }

  /**
   * Send event registration confirmation
   * @param {object} params - Event registration parameters
   * @returns {Promise<object>} Response
   */
  async sendEventRegistrationConfirmation({ 
    userEmail, 
    userName, 
    eventTitle, 
    eventDate, 
    eventTime, 
    eventLocation, 
    eventLink, 
    eventUrl 
  }) {
    const variables = {
      user_name: userName,
      event_title: eventTitle,
      event_date: eventDate,
      event_time: eventTime,
      event_location: eventLocation,
      event_link: eventLink || '',
      event_url: eventUrl
    };

    return this.sendEmail('event_registration_confirmation', userEmail, userName, variables);
  }

  /**
   * Send event reminder (24 hours before)
   * @param {object} params - Event reminder parameters
   * @returns {Promise<object>} Response
   */
  async sendEventReminder24h({ 
    userEmail, 
    userName, 
    eventTitle, 
    eventTime, 
    eventLocation, 
    eventLink, 
    eventUrl 
  }) {
    const variables = {
      user_name: userName,
      event_title: eventTitle,
      event_time: eventTime,
      event_location: eventLocation,
      event_link: eventLink || '',
      event_url: eventUrl
    };

    return this.sendEmail('event_reminder_24h', userEmail, userName, variables);
  }

  /**
   * Send event reminder (1 hour before)
   * @param {object} params - Event reminder parameters
   * @returns {Promise<object>} Response
   */
  async sendEventReminder1h({ 
    userEmail, 
    userName, 
    eventTitle, 
    eventTime, 
    eventLocation, 
    eventLink, 
    eventUrl 
  }) {
    const variables = {
      user_name: userName,
      event_title: eventTitle,
      event_time: eventTime,
      event_location: eventLocation,
      event_link: eventLink || '',
      event_url: eventUrl
    };

    return this.sendEmail('event_reminder_1h', userEmail, userName, variables);
  }
}

export default new EmailNotificationService();