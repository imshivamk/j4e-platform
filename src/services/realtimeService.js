import { supabase } from '../lib/supabase';

/**
 * Realtime Service for Supabase subscriptions
 * Handles live messaging, notifications, and activity feed updates
 */

class RealtimeService {
  constructor() {
    this.subscriptions = new Map();
  }

  /**
   * Subscribe to new messages in a conversation
   * @param {string} conversationId - The conversation to subscribe to
   * @param {Function} callback - Function to call when new message arrives
   * @returns {Object} Subscription object
   */
  subscribeToMessages(conversationId, callback) {
    const channelName = `messages:${conversationId}`;
    
    // Remove existing subscription if any
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          callback(payload?.new);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to message updates (edit/delete)
   * @param {string} conversationId - The conversation to subscribe to
   * @param {Function} onUpdate - Function to call when message is updated
   * @param {Function} onDelete - Function to call when message is deleted
   * @returns {Object} Subscription object
   */
  subscribeToMessageUpdates(conversationId, onUpdate, onDelete) {
    const channelName = `message-updates:${conversationId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          onUpdate(payload?.new);
        }
      )?.on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          onDelete(payload?.old);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to user's notifications
   * @param {string} userId - The user ID to get notifications for
   * @param {Function} callback - Function to call when new notification arrives
   * @returns {Object} Subscription object
   */
  subscribeToNotifications(userId, callback) {
    const channelName = `notifications:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          callback(payload?.new);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to notification updates (mark as read)
   * @param {string} userId - The user ID to monitor
   * @param {Function} callback - Function to call when notification is updated
   * @returns {Object} Subscription object
   */
  subscribeToNotificationUpdates(userId, callback) {
    const channelName = `notification-updates:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          callback(payload?.new);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to activity feed updates
   * @param {string} userId - The user ID to get activities for
   * @param {Function} callback - Function to call when new activity arrives
   * @returns {Object} Subscription object
   */
  subscribeToActivities(userId, callback) {
    const channelName = `activities:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activities',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          callback(payload?.new);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to conversation list updates (new conversations)
   * @param {string} userId - The user ID to monitor conversations for
   * @param {Function} callback - Function to call when conversation is created/updated
   * @returns {Object} Subscription object
   */
  subscribeToConversations(userId, callback) {
    const channelName = `conversations:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations'
        },
        (payload) => {
          // Only trigger if user is participant
          // FIX: Use correct column names from schema
          if (payload?.new?.participant_one_id === userId || payload?.new?.participant_two_id === userId) {
            callback(payload);
          }
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to typing indicators
   * @param {string} conversationId - The conversation to monitor
   * @param {Function} callback - Function to call when someone is typing
   * @returns {Object} Subscription object
   */
  subscribeToTyping(conversationId, callback) {
    const channelName = `typing:${conversationId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on('broadcast', { event: 'typing' }, (payload) => {
        callback(payload);
      })?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Broadcast typing indicator
   * @param {string} conversationId - The conversation ID
   * @param {string} userId - The user who is typing
   * @param {boolean} isTyping - Whether user is currently typing
   */
  async broadcastTyping(conversationId, userId, isTyping) {
    const channelName = `typing:${conversationId}`;
    const channel = this.subscriptions?.get(channelName);
    
    if (channel) {
      await channel?.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId, isTyping, timestamp: new Date()?.toISOString() }
      });
    }
  }

  /**
   * Subscribe to online presence
   * @param {string} userId - The user ID to track
   * @param {Function} callback - Function to call when presence changes
   * @returns {Object} Subscription object
   */
  subscribeToPresence(userId, callback) {
    const channelName = `presence:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on('presence', { event: 'sync' }, () => {
        const state = channel?.presenceState();
        callback(state);
      })?.on('presence', { event: 'join' }, ({ key, newPresences }) => {
        callback({ event: 'join', key, newPresences });
      })?.on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        callback({ event: 'leave', key, leftPresences });
      })?.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel?.track({
            user_id: userId,
            online_at: new Date()?.toISOString()
          });
        }
      });

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to connection requests
   * @param {string} userId - The user ID to monitor connection requests for
   * @param {Function} callback - Function to call when connection request is created/updated
   * @returns {Object} Subscription object
   */
  subscribeToConnectionRequests(userId, callback) {
    const channelName = `connection-requests:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'connections',
          filter: `receiver_id=eq.${userId}`
        },
        (payload) => {
          callback(payload);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to event RSVPs
   * @param {string} userId - The user ID to monitor event registrations for
   * @param {Function} callback - Function to call when event registration is created/updated
   * @returns {Object} Subscription object
   */
  subscribeToEventRSVPs(userId, callback) {
    const channelName = `event-rsvps:${userId}`;
    
    this.unsubscribe(channelName);

    const channel = supabase?.channel(channelName)?.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'event_rsvps',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          callback(payload);
        }
      )?.subscribe();

    this.subscriptions?.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to all activity types for comprehensive notification system
   * @param {string} userId - The user ID to monitor
   * @param {Function} onMessage - Callback for new messages
   * @param {Function} onConnection - Callback for connection updates
   * @param {Function} onEvent - Callback for event updates
   * @param {Function} onActivity - Callback for activity feed updates
   * @returns {Object} Object containing all subscriptions
   */
  subscribeToAllUpdates(userId, { onMessage, onConnection, onEvent, onActivity }) {
    const subscriptions = {};

    // Subscribe to new messages in all conversations
    if (onMessage) {
      subscriptions.messages = this.subscribeToMessages(userId, onMessage);
    }

    // Subscribe to connection requests
    if (onConnection) {
      subscriptions.connections = this.subscribeToConnectionRequests(userId, onConnection);
    }

    // Subscribe to event RSVPs
    if (onEvent) {
      subscriptions.events = this.subscribeToEventRSVPs(userId, onEvent);
    }

    // Subscribe to activity feed
    if (onActivity) {
      subscriptions.activities = this.subscribeToActivities(userId, onActivity);
    }

    return subscriptions;
  }

  /**
   * Unsubscribe from a specific channel
   * @param {string} channelName - The channel name to unsubscribe from
   */
  unsubscribe(channelName) {
    const channel = this.subscriptions?.get(channelName);
    if (channel) {
      supabase?.removeChannel(channel);
      this.subscriptions?.delete(channelName);
    }
  }

  /**
   * Unsubscribe from all channels
   */
  unsubscribeAll() {
    this.subscriptions?.forEach((channel, channelName) => {
      supabase?.removeChannel(channel);
    });
    this.subscriptions?.clear();
  }

  /**
   * Get all active subscriptions
   * @returns {Array} List of active channel names
   */
  getActiveSubscriptions() {
    return Array.from(this.subscriptions?.keys());
  }
}

// Export singleton instance
export const realtimeService = new RealtimeService();
export default realtimeService;