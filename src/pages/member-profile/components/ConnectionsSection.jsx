import React from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { Loader2 } from 'lucide-react';

const ConnectionsSection = ({ connections, mutualConnections, loading, onViewAll }) => {
  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Users" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Connections</h2>
        </div>
        {connections?.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onViewAll}>
            View All
          </Button>
        )}
      </div>
      {mutualConnections > 0 && (
        <div className="mb-4 p-3 bg-primary/5 rounded-lg">
          <p className="text-sm text-foreground">
            <span className="font-semibold">{mutualConnections}</span> mutual connections
          </p>
        </div>
      )}
      
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading connections...</span>
        </div>
      ) : connections?.length === 0 ? (
        <div className="text-center py-8">
          <Icon name="Users" size={40} className="text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-sm text-muted-foreground">No connections yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {connections?.map((connection) => (
            <div key={connection?.id} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex-shrink-0">
                <Image
                  src={connection?.avatar}
                  alt={connection?.avatarAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground truncate">
                  {connection?.name}
                </h3>
                <p className="text-xs text-muted-foreground truncate">{connection?.title}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConnectionsSection;