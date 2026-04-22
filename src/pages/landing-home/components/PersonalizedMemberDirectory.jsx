import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { memberService } from '../../../services/memberService';
import MemberCard from '../../member-directory/components/MemberCard';
import { connectionService } from '../../../services/connectionService';
import { useAuth } from '../../../context/AuthContext';

const PersonalizedMemberDirectory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRecentMembers();
  }, []);

  const loadRecentMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await memberService?.getAllMembers({}, {
        limit: 6
      });
      setMembers(result?.members || []);
    } catch (err) {
      console.error('Error loading recent members:', err);
      setError('Failed to load members');
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (memberId) => {
    try {
      await connectionService?.sendConnectionRequest(memberId);
      alert('Connection request sent successfully!');
    } catch (err) {
      console.error('Error sending connection request:', err);
      alert(err?.message || 'Failed to send connection request');
    }
  };

  const handleViewDirectory = () => {
    navigate('/directory');
  };

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center py-12">
            <Icon name="Loader2" size={32} className="animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (error || members?.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Member Directory
            </h2>
            <p className="text-muted-foreground">
              Connect with recently joined members in the J4E community
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleViewDirectory}
            iconName="ArrowRight"
            iconPosition="right"
          >
            View Full Directory
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members?.map((member) => (
            <MemberCard 
              key={member?.id} 
              member={member}
              onConnect={handleConnect}
              onAccept={() => {}}
              onDecline={() => {}}
              onMessage={() => {}}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PersonalizedMemberDirectory;