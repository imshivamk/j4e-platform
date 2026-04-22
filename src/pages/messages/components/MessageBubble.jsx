import React from 'react';
import Icon from '../../../components/AppIcon';

const MessageBubble = ({ message }) => {
  const isSent = message?.type === 'sent';

  const getStatusIcon = () => {
    switch (message?.status) {
      case 'sent':
        return <Icon name="Check" size={14} className="text-muted-foreground" />;
      case 'delivered':
        return (
          <div className="flex -space-x-1">
            <Icon name="Check" size={14} className="text-muted-foreground" />
            <Icon name="Check" size={14} className="text-muted-foreground" />
          </div>
        );
      case 'read':
        return (
          <div className="flex -space-x-1">
            <Icon name="Check" size={14} className="text-primary" />
            <Icon name="Check" size={14} className="text-primary" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] ${isSent ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {/* Message Content */}
        <div
          className={`rounded-2xl px-4 py-2 ${
            isSent
              ? 'bg-primary text-primary-foreground rounded-br-sm'
              : 'bg-muted text-foreground rounded-bl-sm'
          }`}
        >
          {message?.content && (
            <p className="text-sm whitespace-pre-wrap break-words">{message?.content}</p>
          )}
          
          {/* Attachment */}
          {message?.attachment && (
            <div className="mt-2 p-3 bg-background/10 rounded-lg flex items-center gap-3">
              <div className="p-2 bg-background/20 rounded">
                <Icon 
                  name={message?.attachment?.type === 'pdf' ? 'FileText' : 'File'} 
                  size={20} 
                  className={isSent ? 'text-primary-foreground' : 'text-foreground'}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{message?.attachment?.name}</p>
                <p className="text-xs opacity-75">{message?.attachment?.size}</p>
              </div>
              <button className="p-1 hover:bg-background/20 rounded transition-smooth">
                <Icon 
                  name="Download" 
                  size={18} 
                  className={isSent ? 'text-primary-foreground' : 'text-foreground'}
                />
              </button>
            </div>
          )}
        </div>

        {/* Timestamp and Status */}
        <div className="flex items-center gap-1 px-2">
          <span className="text-xs text-muted-foreground">{message?.timestamp}</span>
          {isSent && getStatusIcon()}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;