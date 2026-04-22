import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { connectionService } from '../../../services/connectionService';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../context/AuthContext';
import { Loader2 } from 'lucide-react';

const RecentConnections = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recentConnections, setRecentConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch recent connections
  useEffect(() => {
    const fetchConnections = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        // Fetch ONLY accepted connections
        const connections = await connectionService?.getUserConnections('accepted');
        
        // Filter to ensure only accepted status (double-check)
        const acceptedConnections = connections?.filter(conn => conn?.status === 'accepted');
        
        // Get only the 4 most recent
        const recent = acceptedConnections?.slice(0, 4)?.map(conn => ({
          id: conn?.user?.id,
          name: conn?.user?.fullName || 'Unknown User',
          title: conn?.user?.designation || 'Member',
          avatar: conn?.user?.avatarUrl || 'https://via.placeholder.com/150',
          avatarAlt: `Profile photo of ${conn?.user?.fullName || 'user'}`,
          connectedDate: conn?.createdAt ? getRelativeTime(conn?.createdAt) : 'Recently',
          mutualConnections: 0,
          isVerified: false
        }));

        setRecentConnections(recent || []);
      } catch (error) {
        console.error('Error fetching connections:', error);
        setRecentConnections([]);
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, [user]);

  // Subscribe to new connections in real-time
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase?.channel('connections_changes')?.on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'connections',
          filter: `receiver_id=eq.${user?.id}`
        },
        async (payload) => {
          console.log('New connection received:', payload);
          
          // Fetch the full connection data with profile info
          const { data, error } = await supabase?.from('connections')?.select(`
              *,
              requester:requester_id (
                id,
                full_name,
                avatar_url,
                designation
              )
            `)?.eq('id', payload?.new?.id)?.single();

          if (!error && data && data?.status === 'accepted') {
            const newConnection = {
              id: data?.requester?.id,
              name: data?.requester?.full_name || 'Unknown User',
              title: data?.requester?.designation || 'Member',
              avatar: data?.requester?.avatar_url || 'https://via.placeholder.com/150',
              avatarAlt: `Profile photo of ${data?.requester?.full_name || 'user'}`,
              connectedDate: 'Just now',
              mutualConnections: 0,
              isVerified: false
            };

            setRecentConnections(prev => [newConnection, ...prev?.slice(0, 3)]);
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
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return '1 day ago';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 14) return '1 week ago';
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  const handleViewProfile = (memberId) => {
    navigate(`/profile/${memberId}`);
  };

  const handleMessage = (memberId, e) => {
    e?.stopPropagation();
    navigate('/messages', { state: { userId: memberId } });
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon name="Users" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Recent Connections</h2>
        </div>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : recentConnections?.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Icon name="Users" size={48} className="mx-auto mb-2 opacity-20" />
          <p className="text-sm">No connections yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recentConnections?.map((connection) =>
          <div
            key={connection?.id}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-smooth cursor-pointer"
            onClick={() => handleViewProfile(connection?.id)}>

              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-muted">
                  <Image
                  src={connection?.avatar}
                  alt={connection?.avatarAlt}
                  className="w-full h-full object-cover" />

                </div>
                {connection?.isVerified &&
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary rounded-full border-2 border-background flex items-center justify-center">
                    <Icon name="Check" size={10} color="white" />
                  </div>
              }
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground truncate">
                  {connection?.name}
                </h3>
                <p className="text-xs text-muted-foreground truncate">{connection?.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-muted-foreground">{connection?.connectedDate}</p>
                  {connection?.mutualConnections > 0 &&
                <>
                      <span className="text-xs text-muted-foreground">•</span>
                      <p className="text-xs text-muted-foreground">
                        {connection?.mutualConnections} mutual
                      </p>
                    </>
                }
                </div>
              </div>
              <Button variant="ghost" size="sm" iconName="MessageCircle" onClick={(e) => handleMessage(connection?.id, e)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecentConnections;