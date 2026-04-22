import { supabase } from '../lib/supabase';
import emailNotificationService from './emailNotificationService';

/**
 * Connection Service - Handles member connection operations
 * Converts between snake_case (database) and camelCase (React)
 */

export const connectionService = {
  /**
   * Send a connection request to another member
   * @param {string} receiverId - ID of the member to connect with
   * @param {string} message - Optional message
   * @returns {Promise<Object>} Created connection object
   */
  async sendConnectionRequest(receiverId, message = '') {
    try {
      // Validate receiverId to prevent invalid UUID errors
      if (!receiverId || receiverId === ':id' || receiverId === 'undefined' || receiverId === 'null') {
        throw new Error('Invalid receiver ID provided');
      }

      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Check if connection already exists
      const existingConnection = await this.checkConnectionStatus(receiverId);
      if (existingConnection) {
        throw new Error(`Connection already exists with status: ${existingConnection.status}`);
      }

      const { data, error } = await supabase?.from('connections')?.insert({
          requester_id: user?.id,
          receiver_id: receiverId,
          message,
          status: 'pending'
        })?.select(`
          *,
          requester:profiles!connections_requester_id_fkey(id, full_name, email),
          receiver:profiles!connections_receiver_id_fkey(id, full_name, email)
        `)?.single();

      if (error) throw error;

      // Send email notification to receiver
      if (data?.receiver?.email) {
        try {
          const appUrl = window.location?.origin;
          await emailNotificationService?.sendConnectionRequest({
            receiverId: receiverId,
            requesterName: data?.requester?.full_name || 'A member',
            requesterProfileUrl: `${appUrl}/profile/${data?.requester?.id}`,
            receiverEmail: data?.receiver?.email,
            receiverName: data?.receiver?.full_name || 'User',
            message: message,
            acceptUrl: `${appUrl}/dashboard`
          });
        } catch (emailError) {
          console.error('Failed to send connection request email:', emailError);
          // Don't fail the connection request if email fails
        }
      }

      return data;
    } catch (error) {
      console.error('Error sending connection request:', error);
      throw error;
    }
  },

  /**
   * Accept a connection request
   * @param {string} connectionId - Connection ID
   * @returns {Promise<Object>} Updated connection object
   */
  async acceptConnectionRequest(connectionId) {
    try {
      const { data, error } = await supabase?.from('connections')?.update({ status: 'accepted' })?.eq('id', connectionId)?.select(`
          *,
          requester:profiles!connections_requester_id_fkey(id, full_name, email),
          receiver:profiles!connections_receiver_id_fkey(id, full_name, email)
        `)?.single();

      if (error) throw error;

      // Send email notification to requester
      if (data?.requester?.email) {
        try {
          const appUrl = window.location?.origin;
          await emailNotificationService?.sendConnectionAccepted({
            connectorName: data?.receiver?.full_name || 'A member',
            connectorProfileUrl: `${appUrl}/profile/${data?.receiver?.id}`,
            requesterEmail: data?.requester?.email,
            requesterName: data?.requester?.full_name || 'User'
          });
        } catch (emailError) {
          console.error('Failed to send connection accepted email:', emailError);
          // Don't fail the acceptance if email fails
        }
      }

      return data;
    } catch (error) {
      console.error('Error accepting connection:', error);
      throw error;
    }
  },

  /**
   * Reject a connection request
   * @param {string} connectionId - Connection ID
   * @returns {Promise<Object>} Updated connection object
   */
  async rejectConnectionRequest(connectionId) {
    try {
      const { data, error } = await supabase?.from('connections')?.update({ status: 'rejected' })?.eq('id', connectionId)?.select()?.single();
      
      if (error) throw error;

      return {
        id: data?.id,
        status: data?.status,
        updatedAt: data?.updated_at
      };
    } catch (error) {
      console.error('Error rejecting connection:', error);
      throw error;
    }
  },

  /**
   * Get all connections for current user
   * @param {string} status - Optional status filter
   * @returns {Promise<Array>} Array of connection objects
   */
  async getUserConnections(status = null) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      let query = supabase?.from('connections')?.select(`
          *,
          requester:requester_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          ),
          receiver:receiver_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          )
        `)?.or(`requester_id.eq.${user?.id},receiver_id.eq.${user?.id}`)?.order('created_at', { ascending: false });

      if (status) {
        query = query?.eq('status', status);
      }

      const { data, error } = await query;
      
      if (error) throw error;

      return data?.map(conn => {
        // Determine if current user is requester or receiver
        const isRequester = conn?.requester_id === user?.id;
        const otherUser = isRequester ? conn?.receiver : conn?.requester;

        return {
          id: conn?.id,
          status: conn?.status,
          message: conn?.message,
          createdAt: conn?.created_at,
          isRequester: isRequester,
          user: {
            id: otherUser?.id,
            fullName: otherUser?.full_name,
            avatarUrl: otherUser?.avatar_url,
            designation: otherUser?.designation,
            company: otherUser?.company
          }
        };
      });
    } catch (error) {
      console.error('Error fetching connections:', error);
      throw error;
    }
  },

  /**
   * Get incoming connection requests (where current user is receiver)
   * @returns {Promise<Array>} Array of incoming connection request objects
   */
  async getIncomingConnectionRequests() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        ?.from('connections')
        ?.select(`
          *,
          requester:requester_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          )
        `)
        ?.eq('receiver_id', user?.id)
        ?.eq('status', 'pending')
        ?.order('created_at', { ascending: false });
      
      if (error) throw error;

      return data?.map(conn => ({
        id: conn?.id,
        status: conn?.status,
        message: conn?.message,
        createdAt: conn?.created_at,
        isRequester: false,
        user: {
          id: conn?.requester?.id,
          fullName: conn?.requester?.full_name,
          avatarUrl: conn?.requester?.avatar_url,
          designation: conn?.requester?.designation,
          company: conn?.requester?.company
        }
      })) || [];
    } catch (error) {
      console.error('Error fetching incoming connection requests:', error);
      throw error;
    }
  },

  /**
   * Get sent connection requests (where current user is requester)
   * @returns {Promise<Array>} Array of sent connection request objects
   */
  async getSentConnectionRequests() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        ?.from('connections')
        ?.select(`
          *,
          receiver:receiver_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          )
        `)
        ?.eq('requester_id', user?.id)
        ?.eq('status', 'pending')
        ?.order('created_at', { ascending: false });
      
      if (error) throw error;

      return data?.map(conn => ({
        id: conn?.id,
        status: conn?.status,
        message: conn?.message,
        createdAt: conn?.created_at,
        isRequester: true,
        user: {
          id: conn?.receiver?.id,
          fullName: conn?.receiver?.full_name,
          avatarUrl: conn?.receiver?.avatar_url,
          designation: conn?.receiver?.designation,
          company: conn?.receiver?.company
        }
      })) || [];
    } catch (error) {
      console.error('Error fetching sent connection requests:', error);
      throw error;
    }
  },

  /**
   * Check if connection exists between two users
   * @param {string} userId - User ID to check connection with
   * @returns {Promise<Object|null>} Connection object or null
   */
  async checkConnectionStatus(userId) {
    try {
      // Validate userId to prevent invalid UUID errors
      if (!userId || userId === ':id' || userId === 'undefined' || userId === 'null') {
        console.error('Invalid userId provided to checkConnectionStatus:', userId);
        return null;
      }

      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('connections')?.select('*')?.or(`and(requester_id.eq.${user?.id},receiver_id.eq.${userId}),and(requester_id.eq.${userId},receiver_id.eq.${user?.id})`)?.maybeSingle();
      
      if (error) throw error;

      return data ? {
        id: data?.id,
        status: data?.status,
        isRequester: data?.requester_id === user?.id
      } : null;
    } catch (error) {
      console.error('Error checking connection status:', error);
      throw error;
    }
  },

  /**
   * Get connections for a specific user profile (for viewing other members' connections)
   * @param {string} userId - User ID to fetch connections for
   * @param {number} limit - Optional limit for number of connections to return
   * @returns {Promise<Array>} Array of connection objects
   */
  async getUserProfileConnections(userId, limit = 4) {
    try {
      // Validate userId to prevent invalid UUID errors
      if (!userId || userId === ':id' || userId === 'undefined' || userId === 'null') {
        console.error('Invalid userId provided to getUserProfileConnections:', userId);
        return [];
      }

      const { data, error } = await supabase
        ?.from('connections')
        ?.select(`
          id,
          requester_id,
          receiver_id,
          status,
          created_at,
          requester:requester_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          ),
          receiver:receiver_id (
            id,
            full_name,
            avatar_url,
            designation,
            company
          )
        `)
        ?.or(`requester_id.eq.${userId},receiver_id.eq.${userId}`)
        ?.eq('status', 'accepted')
        ?.order('created_at', { ascending: false })
        ?.limit(limit);

      if (error) throw error;

      // Transform data to return the connected user (not the profile owner)
      return data?.map(conn => {
        const isRequester = conn?.requester_id === userId;
        const connectedUser = isRequester ? conn?.receiver : conn?.requester;

        return {
          id: conn?.id,
          userId: connectedUser?.id,
          name: connectedUser?.full_name || 'Unknown User',
          title: connectedUser?.designation && connectedUser?.company 
            ? `${connectedUser?.designation} at ${connectedUser?.company}`
            : connectedUser?.designation || connectedUser?.company || 'Member',
          avatar: connectedUser?.avatar_url || 'https://via.placeholder.com/150',
          avatarAlt: `Profile photo of ${connectedUser?.full_name || 'user'}`,
          createdAt: conn?.created_at
        };
      }) || [];
    } catch (error) {
      console.error('Error fetching user profile connections:', error);
      throw error;
    }
  },

  /**
   * Get total count of accepted connections for a user
   * @param {string} userId - User ID to count connections for
   * @returns {Promise<number>} Total count of accepted connections
   */
  async getConnectionsCount(userId) {
    try {
      // Validate userId to prevent invalid UUID errors
      if (!userId || userId === ':id' || userId === 'undefined' || userId === 'null') {
        console.error('Invalid userId provided to getConnectionsCount:', userId);
        return 0;
      }

      const { count, error } = await supabase
        ?.from('connections')
        ?.select('*', { count: 'exact', head: true })
        ?.or(`requester_id.eq.${userId},receiver_id.eq.${userId}`)
        ?.eq('status', 'accepted');

      if (error) throw error;

      return count || 0;
    } catch (error) {
      console.error('Error counting connections:', error);
      return 0;
    }
  },

  /**
   * Get mutual connections between current user and another user
   * @param {string} userId - User ID to find mutual connections with
   * @returns {Promise<number>} Count of mutual connections
   */
  async getMutualConnectionsCount(userId) {
    try {
      // Validate userId to prevent invalid UUID errors
      if (!userId || userId === ':id' || userId === 'undefined' || userId === 'null') {
        console.error('Invalid userId provided to getMutualConnectionsCount:', userId);
        return 0;
      }

      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) return 0;

      // Get current user's connections
      const { data: myConnections, error: myError } = await supabase
        ?.from('connections')
        ?.select('requester_id, receiver_id')
        ?.or(`requester_id.eq.${user?.id},receiver_id.eq.${user?.id}`)
        ?.eq('status', 'accepted');

      if (myError) throw myError;

      // Get other user's connections
      const { data: theirConnections, error: theirError } = await supabase
        ?.from('connections')
        ?.select('requester_id, receiver_id')
        ?.or(`requester_id.eq.${userId},receiver_id.eq.${userId}`)
        ?.eq('status', 'accepted');

      if (theirError) throw theirError;

      // Extract user IDs from connections
      const myConnectionIds = new Set(
        myConnections?.map(conn => 
          conn?.requester_id === user?.id ? conn?.receiver_id : conn?.requester_id
        ) || []
      );

      const theirConnectionIds = theirConnections?.map(conn => 
        conn?.requester_id === userId ? conn?.receiver_id : conn?.requester_id
      ) || [];

      // Count mutual connections
      const mutualCount = theirConnectionIds?.filter(id => myConnectionIds?.has(id))?.length || 0;

      return mutualCount;
    } catch (error) {
      console.error('Error counting mutual connections:', error);
      return 0;
    }
  }
};