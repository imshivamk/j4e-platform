import React from 'react';
import Icon from '../../../components/AppIcon';

const EmptyState = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-background">
      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
        <Icon name="MessageSquare" size={48} className="text-muted-foreground" />
      </div>
      <h2 className="text-2xl font-semibold text-foreground mb-2">
        Select a conversation
      </h2>
      <p className="text-muted-foreground max-w-md">
        Choose a conversation from the list to start messaging with your connections and collaboration partners.
      </p>
    </div>
  );
};

export default EmptyState;