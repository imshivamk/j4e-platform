import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import Icon from '../../../components/AppIcon';
import { useRealtimePresence } from '../../../hooks/useRealtimePresence';

export default function ConversationList({ 
  conversations, 
  selectedConversation, 
  onSelectConversation,
  currentUserId 
}) {
  // Track online status of conversation participants
  const participantIds = conversations?.map((conv) => 
    conv?.participant_one_id === currentUserId ? conv?.participant_two_id : conv?.participant_one_id
  ) || [];
  
  const { isUserOnline } = useRealtimePresence(currentUserId, participantIds);

  const getOtherParticipant = (conversation) => {
    // Handle both conversation formats
    if (conversation?.otherUser) {
      return conversation?.otherUser;
    }
    return conversation?.participant_one_id === currentUserId
      ? conversation?.participant_two
      : conversation?.participant_one;
  };

  const getUnreadCount = (conversation) => {
    // This would be calculated from messages where status !== 'read' and receiver is current user
    return conversation?.unread_count || 0;
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 p-6">
            <Icon name="MessageCircle" size={48} className="mb-4" />
            <p className="text-center">No conversations yet</p>
          </div>
        ) : (
          conversations?.map((conversation) => {
            const otherUser = getOtherParticipant(conversation);
            const isSelected = selectedConversation?.id === conversation?.id;
            const unreadCount = getUnreadCount(conversation);
            const isOnline = isUserOnline(otherUser?.id);

            return (
              <button
                key={conversation?.id}
                onClick={() => onSelectConversation(conversation)}
                className={`w-full px-6 py-4 flex items-start gap-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                  isSelected ? 'bg-blue-50 hover:bg-blue-50' : ''
                }`}
              >
                {/* Avatar with online indicator */}
                <div className="relative flex-shrink-0">
                  <img
                    src={otherUser?.avatar_url || '/assets/images/no_image.png'}
                    alt={otherUser?.full_name || 'User'}
                    className="w-12 h-12 rounded-full"
                  />
                  {isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                  )}
                </div>

                {/* Conversation Info */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {otherUser?.full_name || 'Unknown User'}
                    </h3>
                    {conversation?.last_message_at && (
                      <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                        {formatDistanceToNow(new Date(conversation?.last_message_at), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600 truncate">
                      {conversation?.last_message || 'No messages yet'}
                    </p>
                    {unreadCount > 0 && (
                      <span className="flex-shrink-0 ml-2 bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}