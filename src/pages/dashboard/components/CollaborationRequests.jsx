import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../context/AuthContext';


const CollaborationRequests = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch collaboration requests
  useEffect(() => {
    const fetchRequests = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // First, get user's businesses
        const { data: businesses, error: businessError } = await supabase
          ?.from('businesses')
          ?.select('id')
          ?.eq('owner_id', user?.id);

        if (businessError) {
          console.error('Error fetching businesses:', businessError);
          setRequests([]);
          return;
        }

        // If user has no businesses, return empty array
        if (!businesses || businesses?.length === 0) {
          setRequests([]);
          return;
        }

        const businessIds = businesses?.map(b => b?.id);

        // Fetch collaboration requests for user's businesses
        const { data, error } = await supabase
          ?.from('collaboration_requests')
          ?.select(`
            *,
            requester:requester_id (
              id,
              full_name,
              avatar_url,
              designation
            ),
            business:business_id (
              id,
              name
            )
          `)
          ?.in('business_id', businessIds)
          ?.eq('status', 'pending')
          ?.order('created_at', { ascending: false })
          ?.limit(3);

        if (error) {
          console.error('Error fetching collaboration requests:', error);
          setRequests([]);
          return;
        }

        const transformedRequests = data?.map(req => ({
          id: req?.id,
          type: 'business',
          from: {
            id: req?.requester?.id,
            name: req?.requester?.full_name || 'Unknown User',
            title: req?.requester?.designation || 'Member',
            avatar: req?.requester?.avatar_url || 'https://via.placeholder.com/150',
            avatarAlt: `Profile photo of ${req?.requester?.full_name || 'user'}`
          },
          message: req?.proposal || 'Interested in collaboration',
          time: getRelativeTime(req?.created_at),
          priority: 'medium'
        })) || [];

        setRequests(transformedRequests);
      } catch (error) {
        // Handle AbortError specifically - this happens during auth session refresh
        if (error?.name === 'AbortError' || error?.message?.includes('AbortError')) {
          console.warn('Request aborted during auth refresh');
          setRequests([]);
        } else {
          console.error('Error fetching collaboration requests:', error);
          setRequests([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [user]);

  // Subscribe to new collaboration requests in real-time
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase?.channel('collaboration_requests_changes')?.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'collaboration_requests',
          filter: `business_id=in.(select id from businesses where owner_id=${user?.id})`
        },
        async (payload) => {
          console.log('New collaboration request received:', payload);
          
          // Fetch the full request data with profile info
          const { data, error } = await supabase?.from('collaboration_requests')?.select(`
              *,
              requester:requester_id (
                id,
                full_name,
                avatar_url,
                designation
              )
            `)?.eq('id', payload?.new?.id)?.single();

          if (!error && data) {
            const newRequest = {
              id: data?.id,
              type: 'business',
              from: {
                id: data?.requester?.id,
                name: data?.requester?.full_name || 'Unknown User',
                title: data?.requester?.designation || 'Member',
                avatar: data?.requester?.avatar_url || 'https://via.placeholder.com/150',
                avatarAlt: `Profile photo of ${data?.requester?.full_name || 'user'}`
              },
              message: data?.proposal || 'Interested in collaboration',
              time: 'Just now',
              priority: 'high'
            };

            setRequests(prev => [newRequest, ...prev?.slice(0, 2)]);
          }
        }
      )?.subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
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
      const { error } = await supabase?.from('collaboration_requests')?.update({ status: 'accepted' })?.eq('id', requestId);

      if (error) throw error;

      setRequests(requests?.filter((r) => r?.id !== requestId));
    } catch (error) {
      console.error('Error accepting request:', error);
    }
  };

  const handleDecline = async (requestId) => {
    try {
      const { error } = await supabase?.from('collaboration_requests')?.update({ status: 'rejected' })?.eq('id', requestId);

      if (error) throw error;

      setRequests(requests?.filter((r) => r?.id !== requestId));
    } catch (error) {
      console.error('Error declining request:', error);
    }
  };

  const handleViewDetails = (request) => {
    navigate(`/profile/${request?.from?.id}`);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'partnership':
        return 'Handshake';
      case 'mentorship':
        return 'GraduationCap';
      case 'business':
        return 'Briefcase';
      default:
        return 'MessageSquare';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'partnership':
        return 'Partnership';
      case 'mentorship':
        return 'Mentorship';
      case 'business':
        return 'Business Opportunity';
      default:
        return 'Request';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-error';
      case 'medium':
        return 'text-warning';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Handshake" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Collaboration Requests</h2>
          {requests?.length > 0 &&
          <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
              {requests?.length}
            </span>
          }
        </div>
      </div>

      <div className="space-y-4">
        {requests?.map((request) =>
        <div
          key={request?.id}
          className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-smooth">

            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-muted cursor-pointer"
            onClick={() => handleViewDetails(request)}>

                <Image
                src={request?.from?.avatar}
                alt={request?.from?.avatarAlt}
                className="w-full h-full object-cover" />

              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground cursor-pointer hover:text-primary transition-smooth"
                  onClick={() => handleViewDetails(request)}>

                      {request?.from?.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">{request?.from?.title}</p>
                  </div>
                  <Icon name="AlertCircle" size={16} className={getPriorityColor(request?.priority)} />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded">
                    <Icon name={getTypeIcon(request?.type)} size={12} />
                    {getTypeLabel(request?.type)}
                  </span>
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
                  iconSize={14}>

                    Accept
                  </Button>
                  <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDecline(request?.id)}
                  iconName="X"
                  iconPosition="left"
                  iconSize={14}>

                    Decline
                  </Button>
                  <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleViewDetails(request)}>

                    View Profile
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {requests?.length === 0 &&
      <div className="text-center py-8">
          <Icon name="Inbox" size={48} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No pending requests</p>
        </div>
      }
    </div>);

};

export default CollaborationRequests;