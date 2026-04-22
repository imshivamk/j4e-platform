import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { messageService } from '../../services/messageService';
import { realtimeService } from '../../services/realtimeService';
import ConversationList from './components/ConversationList';
import ChatArea from './components/ChatArea';
import EmptyState from './components/EmptyState';

export default function MessagesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);

  const handleBackClick = () => {
    // Check if there's browser history to go back to
    if (window.history?.length > 1) {
      window.history?.back();
    } else {
      // Fallback to dashboard if no history
      navigate('/dashboard');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef?.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await messageService?.getConversations(user?.id);
      setConversations(data);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const data = await messageService?.getMessages(conversationId);
      setMessages(data);
      
      // Mark messages as read
      await messageService?.markMessagesAsRead(conversationId, user?.id);
    } catch (err) {
      setError(err?.message);
    }
  };

  // Handle userId query parameter to auto-open conversation
  useEffect(() => {
    const initializeConversation = async () => {
      const params = new URLSearchParams(location?.search);
      const userId = params?.get('userId');
      
      if (userId && user) {
        // Prevent users from messaging themselves
        if (userId === user?.id) {
          console.error('Cannot message yourself');
          navigate('/messages', { replace: true });
          return;
        }

        try {
          // Get or create conversation with the specified user
          const conversation = await messageService?.getOrCreateConversation(userId);
          if (conversation) {
            // Fetch full conversation details with participant info
            const conversationsList = await messageService?.getConversations();
            const fullConversation = conversationsList?.find(c => c?.id === conversation?.id);
            
            if (fullConversation) {
              setSelectedConversation(fullConversation);
              await loadMessages(fullConversation?.id);
            }
          }
          // Remove query parameter from URL
          navigate('/messages', { replace: true });
        } catch (err) {
          console.error('Error initializing conversation:', err);
          setError('Failed to open conversation');
        }
      }
    };

    if (user) {
      initializeConversation();
    }
  }, [location?.search, user]);

  const handleConversationUpdate = (payload) => {
    if (payload?.eventType === 'INSERT') {
      setConversations(prev => [payload?.new, ...prev]);
    } else if (payload?.eventType === 'UPDATE') {
      setConversations(prev => 
        prev?.map(conv => conv?.id === payload?.new?.id ? payload?.new : conv)
      );
    }
  };

  const handleNewMessage = (newMessage) => {
    setMessages(prev => [...prev, newMessage]);
    
    // Update conversation's last message
    setConversations(prev =>
      prev?.map(conv =>
        conv?.id === newMessage?.conversation_id
          ? { ...conv, last_message: newMessage?.content, last_message_at: newMessage?.created_at }
          : conv
      )
    );

    // Mark as read if user is viewing this conversation
    if (selectedConversation?.id === newMessage?.conversation_id && newMessage?.sender_id !== user?.id) {
      messageService?.markMessagesAsRead(newMessage?.conversation_id, user?.id);
    }
  };

  const handleMessageUpdate = (updatedMessage) => {
    setMessages(prev =>
      prev?.map(msg => msg?.id === updatedMessage?.id ? updatedMessage : msg)
    );
  };

  const handleMessageDelete = (deletedMessage) => {
    setMessages(prev => prev?.filter(msg => msg?.id !== deletedMessage?.id));
  };

  const handleTypingIndicator = (payload) => {
    const { userId, isTyping } = payload?.payload;
    
    if (userId !== user?.id) {
      setTypingUsers(prev => {
        const newSet = new Set(prev);
        if (isTyping) {
          newSet?.add(userId);
        } else {
          newSet?.delete(userId);
        }
        return newSet;
      });

      // Clear typing indicator after 3 seconds
      if (isTyping) {
        setTimeout(() => {
          setTypingUsers(prev => {
            const newSet = new Set(prev);
            newSet?.delete(userId);
            return newSet;
          });
        }, 3000);
      }
    }
  };

  const handleSendMessage = async (content) => {
    try {
      const newMessage = await messageService?.sendMessage(
        selectedConversation?.id,
        content
      );
      
      // Stop typing indicator
      await realtimeService?.broadcastTyping(selectedConversation?.id, user?.id, false);
    } catch (err) {
      setError(err?.message);
    }
  };

  const handleTyping = async (isTyping) => {
    if (selectedConversation?.id) {
      await realtimeService?.broadcastTyping(selectedConversation?.id, user?.id, isTyping);
    }
  };

  // Fetch conversations on mount
  useEffect(() => {
    if (user?.id) {
      loadConversations();
      
      // Subscribe to new conversations
      const conversationSub = realtimeService?.subscribeToConversations(
        user?.id,
        handleConversationUpdate
      );

      return () => {
        realtimeService?.unsubscribe(`conversations:${user?.id}`);
      };
    }
  }, [user?.id]);

  // Subscribe to messages when conversation is selected
  useEffect(() => {
    if (selectedConversation?.id) {
      loadMessages(selectedConversation?.id);
      
      // Subscribe to new messages
      const messageSub = realtimeService?.subscribeToMessages(
        selectedConversation?.id,
        handleNewMessage
      );

      // Subscribe to message updates
      const updateSub = realtimeService?.subscribeToMessageUpdates(
        selectedConversation?.id,
        handleMessageUpdate,
        handleMessageDelete
      );

      // Subscribe to typing indicators
      const typingSub = realtimeService?.subscribeToTyping(
        selectedConversation?.id,
        handleTypingIndicator
      );

      return () => {
        realtimeService?.unsubscribe(`messages:${selectedConversation?.id}`);
        realtimeService?.unsubscribe(`message-updates:${selectedConversation?.id}`);
        realtimeService?.unsubscribe(`typing:${selectedConversation?.id}`);
      };
    }
  }, [selectedConversation?.id]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center h-14 px-4">
          <button
            onClick={handleBackClick}
            className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="flex-1 text-center text-lg font-semibold text-gray-900 pr-8">
            Messages
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        <ConversationList
          conversations={conversations}
          selectedConversation={selectedConversation}
          onSelectConversation={setSelectedConversation}
          currentUserId={user?.id}
        />
        
        {selectedConversation ? (
          <ChatArea
            conversation={selectedConversation}
            messages={messages}
            currentUserId={user?.id}
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
            typingUsers={typingUsers}
            messagesEndRef={messagesEndRef}
          />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}