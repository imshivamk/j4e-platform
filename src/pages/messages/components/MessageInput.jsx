import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MessageInput = ({ onSendMessage, onTyping }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '💡', '✨', '🚀', '💪', '🙌', '👏'];

  const handleInputChange = (e) => {
    setMessage(e?.target?.value);
    
    // Trigger typing indicator
    if (!isTyping && e?.target?.value?.trim()) {
      setIsTyping(true);
      onTyping?.(true);
    }

    // Clear previous timeout
    if (typingTimeoutRef?.current) {
      clearTimeout(typingTimeoutRef?.current);
    }

    // Stop typing indicator after 2 seconds of no input
    if (e?.target?.value?.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        onTyping?.(false);
      }, 2000);
    } else {
      setIsTyping(false);
      onTyping?.(false);
    }
  };

  const handleSend = async () => {
    if (message?.trim() || attachment) {
      await onSendMessage(message, attachment);
      setMessage('');
      setAttachment(null);
      setShowEmojiPicker(false);
      setIsTyping(false);
      onTyping?.(false);
      
      if (typingTimeoutRef?.current) {
        clearTimeout(typingTimeoutRef?.current);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter' && !e?.shiftKey) {
      e?.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emoji) => {
    setMessage(prev => prev + emoji);
    // Re-trigger typing indicator when emoji is added
    if (!isTyping) {
      setIsTyping(true);
      onTyping?.(true);
    }
  };

  const handleFileSelect = (e) => {
    const file = e?.target?.files?.[0];
    if (file) {
      setAttachment({
        file: file,
        name: file?.name,
        size: (file?.size / (1024 * 1024))?.toFixed(2) + ' MB',
        type: file?.type?.includes('pdf') ? 'pdf' : 'file'
      });
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    if (fileInputRef?.current) {
      fileInputRef.current.value = '';
    }
  };

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef?.current) {
        clearTimeout(typingTimeoutRef?.current);
      }
    };
  }, []);

  return (
    <div className="p-4 border-t border-border bg-card">
      {/* Attachment Preview */}
      {attachment && (
        <div className="mb-3 p-3 bg-muted rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="Paperclip" size={16} className="text-muted-foreground" />
            <span className="text-sm text-foreground">{attachment?.name}</span>
            <span className="text-xs text-muted-foreground">({attachment?.size})</span>
          </div>
          <button
            onClick={removeAttachment}
            className="p-1 hover:bg-background rounded transition-smooth"
          >
            <Icon name="X" size={16} className="text-muted-foreground" />
          </button>
        </div>
      )}

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div className="mb-3 p-3 bg-muted rounded-lg">
          <div className="flex flex-wrap gap-2">
            {emojis?.map((emoji, index) => (
              <button
                key={index}
                onClick={() => handleEmojiClick(emoji)}
                className="text-2xl hover:scale-125 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-2">
        {/* Action Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2 hover:bg-muted rounded-lg transition-smooth"
            title="Add Emoji"
          >
            <Icon name="Smile" size={20} className="text-muted-foreground" />
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />
          <button
            onClick={() => fileInputRef?.current?.click()}
            className="p-2 hover:bg-muted rounded-lg transition-smooth"
            title="Attach File"
          >
            <Icon name="Paperclip" size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Text Input */}
        <textarea
          value={message}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          rows={1}
          className="flex-1 px-4 py-2 bg-muted border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent max-h-32"
          style={{ minHeight: '40px' }}
        />

        {/* Send Button */}
        <Button
          onClick={handleSend}
          disabled={!message?.trim() && !attachment}
          size="icon"
          className="flex-shrink-0"
          title="Send Message"
        >
          <Icon name="Send" size={18} />
        </Button>
      </div>
    </div>
  );
};

export default MessageInput;