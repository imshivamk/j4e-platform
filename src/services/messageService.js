import { supabase } from '../lib/supabase';

const convertToSnakeCase = (obj) => {
  const snakeObj = {};
  for (const key in obj) {
    const snakeKey = key?.replace(/[A-Z]/g, letter => `_${letter?.toLowerCase()}`);
    snakeObj[snakeKey] = obj?.[key];
  }
  return snakeObj;
};

const convertToCamelCase = (obj) => {
  if (!obj) return null;
  const camelObj = {};
  for (const key in obj) {
    const camelKey = key?.replace(/_([a-z])/g, (_, letter) => letter?.toUpperCase());
    camelObj[camelKey] = obj?.[key];
  }
  return camelObj;
};

export const messageService = {
  // Get all conversations for current user
  async getConversations() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('conversations')?.select(`
          *,
          participant_one:participant_one_id(id, full_name, avatar_url, designation),
          participant_two:participant_two_id(id, full_name, avatar_url, designation),
          last_message:messages(content, created_at, sender_id)
        `)?.or(`participant_one_id.eq.${user?.id},participant_two_id.eq.${user?.id}`)?.order('last_message_at', { ascending: false });

      if (error) throw error;

      return data?.map(conv => {
        const otherParticipant = conv?.participant_one?.id === user?.id 
          ? conv?.participant_two 
          : conv?.participant_one;
        
        const lastMessage = conv?.last_message?.[0];
        
        return {
          id: conv?.id,
          otherUser: convertToCamelCase(otherParticipant),
          lastMessage: lastMessage ? {
            content: lastMessage?.content,
            createdAt: lastMessage?.created_at,
            isFromCurrentUser: lastMessage?.sender_id === user?.id
          } : null,
          lastMessageAt: conv?.last_message_at,
          createdAt: conv?.created_at
        };
      }) || [];
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  },

  // Get or create conversation between two users
  async getOrCreateConversation(otherUserId) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      // Prevent users from messaging themselves
      if (user?.id === otherUserId) {
        throw new Error('Cannot create conversation with yourself');
      }

      // Normalize participant IDs to match the unique index (LEAST, GREATEST)
      const participantOne = user?.id < otherUserId ? user?.id : otherUserId;
      const participantTwo = user?.id < otherUserId ? otherUserId : user?.id;

      // Try to find existing conversation using normalized ordering
      let { data: existing } = await supabase
        ?.from('conversations')
        ?.select('*')
        ?.eq('participant_one_id', participantOne)
        ?.eq('participant_two_id', participantTwo)
        ?.maybeSingle();

      if (existing) {
        return convertToCamelCase(existing);
      }

      // Create new conversation with normalized ordering
      const { data: newConv, error: createError } = await supabase
        ?.from('conversations')
        ?.insert({
          participant_one_id: participantOne,
          participant_two_id: participantTwo
        })
        ?.select()
        ?.single();

      if (createError) {
        // If insert fails due to race condition, try fetching again
        if (createError?.code === '23505' || createError?.code === '23514') {
          const { data: retryExisting } = await supabase
            ?.from('conversations')
            ?.select('*')
            ?.eq('participant_one_id', participantOne)
            ?.eq('participant_two_id', participantTwo)
            ?.maybeSingle();
          
          if (retryExisting) {
            return convertToCamelCase(retryExisting);
          }
        }
        throw createError;
      }
      
      return convertToCamelCase(newConv);
    } catch (error) {
      console.error('Error getting/creating conversation:', error);
      throw error;
    }
  },

  // Get messages for a conversation
  async getMessages(conversationId) {
    try {
      const { data, error } = await supabase?.from('messages')?.select(`
          *,
          sender:sender_id(id, full_name, avatar_url)
        `)?.eq('conversation_id', conversationId)?.order('created_at', { ascending: true });

      if (error) throw error;

      return data?.map(msg => ({
        ...convertToCamelCase(msg),
        sender: convertToCamelCase(msg?.sender)
      })) || [];
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  },

  // Send a message
  async sendMessage(conversationId, content, attachment = null) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const messageData = {
        conversation_id: conversationId,
        sender_id: user?.id,
        content: content,
        status: 'sent'
      };

      if (attachment) {
        messageData.attachment_url = attachment?.url;
        messageData.attachment_name = attachment?.name;
        messageData.attachment_type = attachment?.type;
      }

      const { data, error } = await supabase?.from('messages')?.insert(messageData)?.select()?.single();

      if (error) throw error;
      return convertToCamelCase(data);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  // Update message status
  async updateMessageStatus(messageId, status) {
    try {
      const { error } = await supabase?.from('messages')?.update({ status })?.eq('id', messageId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating message status:', error);
      throw error;
    }
  },

  // Subscribe to new messages in a conversation
  subscribeToMessages(conversationId, callback) {
    const channel = supabase?.channel(`messages:${conversationId}`)?.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          callback(convertToCamelCase(payload?.new));
        }
      )?.subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  },

  // Get unread message count
  async getUnreadCount() {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: conversations } = await supabase?.from('conversations')?.select('id')?.or(`participant_one_id.eq.${user?.id},participant_two_id.eq.${user?.id}`);

      if (!conversations?.length) return 0;

      const conversationIds = conversations?.map(c => c?.id);

      const { count, error } = await supabase?.from('messages')?.select('*', { count: 'exact', head: true })?.in('conversation_id', conversationIds)?.neq('sender_id', user?.id)?.eq('status', 'delivered');

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  }
};