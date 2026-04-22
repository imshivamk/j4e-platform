import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { connectionService } from '../../../services/connectionService';
import { useAuth } from '../../../context/AuthContext';
import { normalizeAvatarUrl } from '../../../utils/avatarUtils';

const ConnectionRequests = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch connection requests received by current user
  useEffect(() => {
    const fetchConnectionRequests = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Fetch incoming connection requests where receiver_id = current_user_id and status = 'pending'
        const incomingRequests = await connectionService?.getIncomingConnectionRequests();
        
        // Transform to component format
        const transformedRequests = incomingRequests?.map(conn => ({
          id: conn?.id,
          from: {
            id: conn?.user?.id,
            name: conn?.user?.fullName || 'Unknown User',
            title: conn?.user?.designation || 'Member',
            avatar: normalizeAvatarUrl(conn?.user?.avatarUrl) || '/assets/images/no_image.png',
            avatarAlt: `Profile photo of ${conn?.user?.fullName || 'user'}`,
            company: conn?.user?.company
          },
          message: conn?.message || 'Would like to connect with you',
          time: getRelativeTime(conn?.createdAt),
          connectionId: conn?.id
        }));

        setRequests(transformedRequests);
      } catch (error) {
        console.error('Error fetching connection requests:', error);
        setRequests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchConnectionRequests();
  }, [user]);

  const getRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInDays === 1) return '1 day ago';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return `${Math.floor(diffInDays / 7)} weeks ago`;
  };

  const handleAccept = async (requestId) => {
    try {
      await connectionService?.acceptConnectionRequest(requestId);
      setRequests(requests?.filter((r) => r?.id !== requestId));
    } catch (error) {
      console.error('Error accepting connection request:', error);
    }
  };

  const handleDecline = async (requestId) => {
    try {
      await connectionService?.rejectConnectionRequest(requestId);
      setRequests(requests?.filter((r) => r?.id !== requestId));
    } catch (error) {
      console.error('Error declining connection request:', error);
    }
  };

  const handleViewProfile = (request) => {
    navigate(`/profile/${request?.from?.id}`);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="UserPlus" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Connection Requests</h2>
          {requests?.length > 0 && (
            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
              {requests?.length}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {requests?.map((request) => (
          <div
            key={request?.id}
            className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-smooth"
          >
            <div className="flex items-start gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-muted cursor-pointer"
                onClick={() => handleViewProfile(request)}
              >
                <Image
                  src={request?.from?.avatar}
                  alt={request?.from?.avatarAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <h3
                      className="text-sm font-semibold text-foreground cursor-pointer hover:text-primary transition-smooth"
                      onClick={() => handleViewProfile(request)}
                    >
                      {request?.from?.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">{request?.from?.title}</p>
                    {request?.from?.company && (
                      <p className="text-xs text-muted-foreground">{request?.from?.company}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground">{request?.time}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {request?.message}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleAccept(request?.id)}
                    iconName="Check"
                    iconPosition="left"
                    iconSize={14}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDecline(request?.id)}
                    iconName="X"
                    iconPosition="left"
                    iconSize={14}
                  >
                    Decline
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewProfile(request)}
                  >
                    View Profile
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {requests?.length === 0 && (
        <div className="text-center py-8">
          <Icon name="Inbox" size={48} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No pending connection requests</p>
        </div>
      )}
    </div>
  );
};

export default ConnectionRequests;