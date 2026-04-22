import React from 'react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

export default function ChatArea({ 
  conversation, 
  messages, 
  currentUserId, 
  onSendMessage, 
  onTyping,
  typingUsers,
  messagesEndRef 
}) {
  // Get other participant from conversation
  const otherParticipant = conversation?.otherUser || 
    (conversation?.participant_one_id === currentUserId
      ? conversation?.participant_two
      : conversation?.participant_one);

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src={otherParticipant?.avatar_url || '/assets/images/no_image.png'}
            alt={otherParticipant?.full_name || 'User'}
            className="w-10 h-10 rounded-full"
          />
          <div>
            <h2 className="font-semibold text-gray-900">
              {otherParticipant?.full_name || 'Unknown User'}
            </h2>
            <p className="text-sm text-gray-500">
              {otherParticipant?.company || otherParticipant?.designation || 'Member'}
            </p>
          </div>
        </div>
      </div>
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages?.map((message) => (
          <MessageBubble
            key={message?.id}
            message={message}
            isOwn={message?.sender_id === currentUserId}
          />
        ))}
        
        {/* Typing Indicator */}
        {typingUsers?.size > 0 && (
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
            <span>{otherParticipant?.full_name} is typing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Message Input */}
      <div className="bg-white border-t border-gray-200">
        <MessageInput 
          onSendMessage={onSendMessage}
          onTyping={onTyping}
        />
      </div>
    </div>
  );
}