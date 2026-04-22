import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppIcon from '../../../components/AppIcon';
import AppImage from '../../../components/AppImage';
import { recommendationService } from '../../../services/recommendationService';

const Recommendations = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const members = await recommendationService?.getRecommendedMembers(5);
      setRecommendations(members || []);
    } catch (error) {
      console.error('Error loading recommendations:', error);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewProfile = (profileId) => {
    if (profileId) {
      navigate(`/profile/${profileId}`);
    }
  };

  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recommended for You</h3>
        <div className="space-y-4">
          {[1, 2, 3]?.map((i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-12 h-12 bg-muted rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-muted rounded w-32 mb-2"></div>
                <div className="h-3 bg-muted rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Recommended for You</h3>
        <button
          onClick={() => navigate('/directory')}
          className="text-sm text-primary hover:text-primary/80"
        >
          View All
        </button>
      </div>
      <div className="space-y-4">
        {recommendations?.length > 0 ? (
          recommendations?.map((member) => (
            <div
              key={member?.id}
              onClick={() => handleViewProfile(member?.id)}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-smooth"
            >
              <AppImage
                src={member?.avatarUrl || '/assets/images/no_image.png'}
                alt={member?.fullName || 'Member avatar'}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground truncate">
                  {member?.fullName}
                </h4>
                <p className="text-sm text-muted-foreground truncate">
                  {member?.designation}
                </p>
                {member?.matchScore > 0 && (
                  <p className="text-xs text-primary">
                    {member?.matchScore} matching interests
                  </p>
                )}
              </div>
              <AppIcon name="ChevronRight" size={20} className="text-muted-foreground" />
            </div>
          ))
        ) : (
          <div className="text-center py-6">
            <p className="text-muted-foreground">No recommendations available yet</p>
            <button
              onClick={() => navigate('/directory')}
              className="mt-2 text-sm text-primary hover:text-primary/80"
            >
              Browse Members
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Recommendations;