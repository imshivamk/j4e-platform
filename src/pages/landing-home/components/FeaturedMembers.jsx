import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';



import { memberService } from '../../../services/memberService';
import { useAuth } from '../../../context/AuthContext';

const FeaturedMembers = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFeaturedMembers();
  }, []);

  const loadFeaturedMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await memberService?.getAllMembers({}, {
        limit: 4
      });
      setMembers(result?.members || []);
    } catch (err) {
      console.error('Error loading featured members:', err);
      setError('Failed to load featured members');
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewProfile = (memberId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/profile/${memberId}`);
  };

  const handleViewAllMembers = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/directory');
  };

  return null;
};

export default FeaturedMembers;