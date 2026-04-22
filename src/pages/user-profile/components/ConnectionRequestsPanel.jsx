import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { connectionService } from '../../../services/connectionService';
import { useAuth } from '../../../context/AuthContext';
import { normalizeAvatarUrl } from '../../../utils/avatarUtils';

const ConnectionRequestsPanel = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptedRequests, setAcceptedRequests] = useState(new Set());

  useEffect(() => {
    fetchConnectionRequests();
  }, [user]);

  const fetchConnectionRequests = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const incomingRequests = await connectionService?.getIncomingConnectionRequests();
      
      const transformedRequests = incomingRequests?.map(conn => ({
        id: conn?.id,
        senderId: conn?.user?.id,
        senderName: conn?.user?.fullName || 'Unknown User',
        senderDesignation: conn?.user?.designation || 'Member',
        senderCompany: conn?.user?.company || '',
        senderAvatar: normalizeAvatarUrl(conn?.user?.avatarUrl) || '/assets/images/no_image.png',
        senderAvatarAlt: `Profile photo of ${conn?.user?.fullName || 'user'}`,
        message: conn?.message || 'Would like to connect with you',
        time: getRelativeTime(conn?.createdAt)
      }));

      setRequests(transformedRequests);
    } catch (error) {
      console.error('Error fetching connection requests:', error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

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

  const handleAccept = async (requestId, senderId) => {
    try {
      await connectionService?.acceptConnectionRequest(requestId);
      setRequests(requests?.filter((r) => r?.id !== requestId));
      setAcceptedRequests(prev => new Set(prev)?.add(senderId));
    } catch (error) {
      console.error('Error accepting connection request:', error);
    }
  };

  const handleReject = async (requestId) => {
    try {
      await connectionService?.rejectConnectionRequest(requestId);
      setRequests(requests?.filter((r) => r?.id !== requestId));
    } catch (error) {
      console.error('Error rejecting connection request:', error);
    }
  };

  const handleMessage = (senderId) => {
    navigate(`/messages?userId=${senderId}`);
  };

  const handleViewProfile = (senderId) => {
    navigate(`/profile/${senderId}`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Connection Requests</h3>
        <div className="space-y-4">
          {[1, 2, 3]?.map((i) => (
            <div key={i} className="p-4 rounded-lg border border-border animate-pulse">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-full bg-muted"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                  <div className="h-3 bg-muted rounded w-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="UserPlus" size={20} className="text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Connection Requests</h3>
          {requests?.length > 0 && (
            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
              {requests?.length}
            </span>
          )}
        </div>
      </div>
      {requests?.length === 0 ? (
        <div className="text-center py-12 bg-muted/30 rounded-lg border border-border">
          <Icon name="Inbox" size={48} className="text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No new connection requests</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests?.map((request) => {
            const isAccepted = acceptedRequests?.has(request?.senderId);
            
            return (
              <div
                key={request?.id}
                className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-smooth"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-muted cursor-pointer"
                    onClick={() => handleViewProfile(request?.senderId)}
                  >
                    <Image
                      src={request?.senderAvatar}
                      alt={request?.senderAvatarAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="mb-2">
                      <h4
                        className="text-base font-semibold text-foreground cursor-pointer hover:text-primary transition-smooth"
                        onClick={() => handleViewProfile(request?.senderId)}
                      >
                        {request?.senderName}
                      </h4>
                      <p className="text-sm text-muted-foreground">{request?.senderDesignation}</p>
                      {request?.senderCompany && (
                        <p className="text-sm text-muted-foreground">{request?.senderCompany}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <Icon name="MapPin" size={14} className="text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{request?.time}</span>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {request?.message}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {!isAccepted ? (
                        <>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleAccept(request?.id, request?.senderId)}
                            iconName="Check"
                            iconPosition="left"
                            iconSize={14}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReject(request?.id)}
                            iconName="X"
                            iconPosition="left"
                            iconSize={14}
                          >
                            Reject
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleMessage(request?.senderId)}
                          iconName="MessageCircle"
                          iconPosition="left"
                          iconSize={14}
                        >
                          Message
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewProfile(request?.senderId)}
                      >
                        View Profile
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ConnectionRequestsPanel;