import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import ProfileHeader from './components/ProfileHeader';
import AboutSection from './components/AboutSection';
import SkillsSection from './components/SkillsSection';
import ServicesSection from './components/ServicesSection';
import ActivitySection from './components/ActivitySection';
import InterestsSection from './components/InterestsSection';
import ContactSection from './components/ContactSection';
import BusinessSection from './components/BusinessSection';
import ConnectionsSection from './components/ConnectionsSection';
import CollaborationModal from './components/CollaborationModal';
import EditProfileModal from './components/EditProfileModal';
import { Helmet } from 'react-helmet';
import { Loader2, AlertCircle } from 'lucide-react';
import { profileService } from '../../services/profileService';
import { connectionService } from '../../services/connectionService';
import { useAuth } from '../../context/AuthContext';

const MemberProfile = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('not_connected');
  const [connectionId, setConnectionId] = useState(null);
  const [isCollaborationModalOpen, setIsCollaborationModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [memberData, setMemberData] = useState(null);
  const [connectionsData, setConnectionsData] = useState([]);
  const [mutualConnectionsCount, setMutualConnectionsCount] = useState(0);
  const [connectionsLoading, setConnectionsLoading] = useState(false);

  const [privacySettings, setPrivacySettings] = useState({
    showEmail: true,
    showPhone: false,
    showWebsite: true,
    showSocial: true,
    showBusiness: true
  });

  // Validate ID parameter - redirect if invalid
  useEffect(() => {
    // Check if ID is the literal route parameter string or invalid
    if (!id || id === ':id' || id === 'undefined' || id === 'null') {
      console.error('Invalid profile ID:', id);
      navigate('/directory', { replace: true });
      return;
    }
  }, [id, navigate]);

  // Fetch profile data by ID
  useEffect(() => {
    const fetchProfileData = async () => {
      if (!id) {
        setError('Profile ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch profile data from Supabase
        const profileData = await profileService?.getMemberProfile(id);
        
        // Handle case where profile doesn't exist
        if (!profileData) {
          setError('Profile not found. This user may not exist or their profile has not been set up yet.');
          setLoading(false);
          return;
        }
        
        // Transform data to match component structure
        const transformedData = {
          name: profileData?.fullName || 'Unknown User',
          currentRole: profileData?.designation || 'Member',
          title: profileData?.designation || 'Member',
          company: profileData?.company || '',
          profileImage: profileData?.avatarUrl || 'https://via.placeholder.com/150',
          profileImageAlt: `Profile photo of ${profileData?.fullName || 'user'}`,
          location: profileData?.location || '',
          industry: profileData?.industry || '',
          memberSince: profileData?.memberSince ? new Date(profileData.memberSince)?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '',
          joinedDate: profileData?.memberSince ? new Date(profileData.memberSince)?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '',
          connectionsCount: profileData?.connectionsCount || 0,
          isVerified: profileData?.emailVerified || false,
          isPremium: false,
          about: profileData?.bio || '',
          skills: profileData?.skills || [],
          servicesOffered: [],
          posts: [],
          blogs: [],
          events: [],
          interests: [],
          contact: {
            email: profileData?.email || '',
            phone: profileData?.phone || '',
            website: profileData?.websiteUrl || '',
            linkedin: profileData?.linkedinUrl || '',
            twitter: profileData?.twitterUrl || ''
          },
          business: profileData?.company ? {
            name: profileData?.company,
            industry: profileData?.industry || '',
            description: '',
            location: profileData?.location || ''
          } : null
        };

        setMemberData(transformedData);
        setIsOwnProfile(user?.id === id);

        // Check connection status if viewing another user's profile
        if (user?.id && user?.id !== id) {
          try {
            const connStatus = await connectionService?.checkConnectionStatus(id);
            if (connStatus) {
              // Derive 4-state model
              if (connStatus?.status === 'accepted') {
                setConnectionStatus('connected');
              } else if (connStatus?.status === 'pending') {
                setConnectionStatus(connStatus?.isRequester ? 'request_sent' : 'request_received');
              } else {
                setConnectionStatus('not_connected');
              }
              setConnectionId(connStatus?.id);
            } else {
              setConnectionStatus('not_connected');
              setConnectionId(null);
            }
          } catch (err) {
            console.error('Error checking connection status:', err);
            setConnectionStatus('not_connected');
          }
        }

        // Update document title dynamically
        document.title = `${transformedData?.name} | J4E Network`;

      } catch (err) {
        console.error('Error fetching profile:', err);
        setError(err?.message || 'Failed to load profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [id, user]);

  // Fetch connections data
  useEffect(() => {
    const fetchConnections = async () => {
      if (!id) return;

      try {
        setConnectionsLoading(true);

        // Fetch connections for this profile
        const connections = await connectionService?.getUserProfileConnections(id, 4);
        setConnectionsData(connections || []);

        // Fetch mutual connections count if viewing another user's profile
        if (user && user?.id !== id) {
          const mutualCount = await connectionService?.getMutualConnectionsCount(id);
          setMutualConnectionsCount(mutualCount);
        } else {
          setMutualConnectionsCount(0);
        }
      } catch (err) {
        console.error('Error fetching connections:', err);
        // Don't show error to user, just log it
        setConnectionsData([]);
        setMutualConnectionsCount(0);
      } finally {
        setConnectionsLoading(false);
      }
    };

    fetchConnections();
  }, [id, user]);

  const handleConnect = async () => {
    try {
      await connectionService?.sendConnectionRequest(id, '');
      setConnectionStatus('request_sent');
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } catch (error) {
      console.error('Error sending connection request:', error);
    }
  };

  const handleAcceptConnection = async () => {
    try {
      if (!connectionId) return;
      await connectionService?.acceptConnectionRequest(connectionId);
      setConnectionStatus('connected');
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } catch (error) {
      console.error('Error accepting connection:', error);
    }
  };

  const handleDeclineConnection = async () => {
    try {
      if (!connectionId) return;
      await connectionService?.rejectConnectionRequest(connectionId);
      setConnectionStatus('not_connected');
      setConnectionId(null);
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } catch (error) {
      console.error('Error declining connection:', error);
    }
  };

  const handleMessage = () => {
    // Prevent users from messaging themselves
    if (isOwnProfile) {
      console.log('Cannot message yourself');
      return;
    }
    // Navigate to messages page with userId parameter
    navigate(`/messages?userId=${id}`);
  };

  const handleTogglePrivacy = (key) => {
    setPrivacySettings((prev) => ({
      ...prev,
      [`show${key?.charAt(0)?.toUpperCase() + key?.slice(1)}`]: !prev?.[`show${key?.charAt(0)?.toUpperCase() + key?.slice(1)}`]
    }));
  };

  const handleCollaborationSubmit = (formData) => {
    console.log('Collaboration request:', formData);
    setIsCollaborationModalOpen(false);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  const handleProfileUpdate = (updatedData) => {
    setMemberData(prev => ({
      ...prev,
      ...updatedData
    }));
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  return (
    <>
      <Helmet>
        <title>{memberData?.name ? `${memberData?.name} | J4E Network` : 'Member Profile | J4E Network'}</title>
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        {loading &&
        <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">Loading profile...</span>
          </div>
        }

        {error &&
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-center gap-3 text-red-800 mb-2">
                <AlertCircle className="w-6 h-6" />
                <h3 className="font-semibold text-lg">Error Loading Profile</h3>
              </div>
              <p className="text-red-600 mb-4">{error}</p>
              <Button
              variant="outline"
              onClick={() => navigate('/directory')}>

                Back to Directory
              </Button>
            </div>
          </div>
        }

        {!loading && !error && memberData &&
        <main className="max-w-7xl mx-auto px-4 py-8">
            <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth mb-6">

              <Icon name="ArrowLeft" size={16} />
              <span>Back to Directory</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {isOwnProfile && (
                  <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">Keep your profile up to date</p>
                      <Button
                        onClick={() => setIsEditProfileModalOpen(true)}
                        variant="outline"
                        size="sm"
                      >
                        Edit Profile
                      </Button>
                    </div>
                  </div>
                )}

                <ProfileHeader
                member={memberData}
                isOwnProfile={isOwnProfile}
                onConnect={handleConnect}
                onMessage={handleMessage}
                onAccept={handleAcceptConnection}
                onDecline={handleDeclineConnection}
                connectionStatus={connectionStatus} />


                <AboutSection about={memberData?.about} />

                <SkillsSection skills={memberData?.skills} />

                <ServicesSection services={memberData?.servicesOffered} />

                <ActivitySection
                posts={memberData?.posts}
                blogs={memberData?.blogs}
                events={memberData?.events} />


                <InterestsSection interests={memberData?.interests} />

                <BusinessSection
                business={memberData?.business}
                privacySettings={privacySettings}
                onTogglePrivacy={handleTogglePrivacy}
                isOwnProfile={isOwnProfile} />

              </div>

              <div className="space-y-6">
                {/* {!isOwnProfile && (
                  <div className="bg-card rounded-lg shadow-card p-6">
                    <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
                    <div className="space-y-2">
                      <Button
                      variant="default"
                      fullWidth
                      iconName="Handshake"
                      onClick={() => setIsCollaborationModalOpen(true)}>

                        Send Collaboration Request
                      </Button>
                      <Button
                      variant="outline"
                      fullWidth
                      iconName="MessageSquare"
                      onClick={handleMessage}>

                        Send Message
                      </Button>
                    </div>
                  </div>
                )} */}

                <ContactSection
                contact={memberData?.contact}
                privacySettings={privacySettings}
                onTogglePrivacy={handleTogglePrivacy}
                isOwnProfile={isOwnProfile} />


                <ConnectionsSection
                connections={connectionsData}
                mutualConnections={mutualConnectionsCount}
                loading={connectionsLoading}
                onViewAll={() => console.log('View all connections')} />


                <div className="bg-card rounded-lg shadow-card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Icon name="BarChart3" size={20} className="text-primary" />
                    <h2 className="text-lg font-semibold text-foreground">Profile Stats</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Profile Views</span>
                      <span className="text-sm font-semibold text-foreground">1,247</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Search Appearances</span>
                      <span className="text-sm font-semibold text-foreground">3,892</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Connection Rate</span>
                      <span className="text-sm font-semibold text-foreground">68%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {showSuccessMessage && (
              <div className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50">
                Profile updated successfully!
              </div>
            )}

            <CollaborationModal
              isOpen={isCollaborationModalOpen}
              onClose={() => setIsCollaborationModalOpen(false)}
              onSubmit={handleCollaborationSubmit}
              memberName={memberData?.name}
            />

            <EditProfileModal
              isOpen={isEditProfileModalOpen}
              onClose={() => setIsEditProfileModalOpen(false)}
              memberData={memberData}
              onSave={handleProfileUpdate}
            />
          </main>
        }

        {showSuccessMessage &&
        <div className="fixed top-20 right-4 z-50 bg-success text-success-foreground px-4 py-3 rounded-lg shadow-modal flex items-center gap-2 animate-slide-in">
            <Icon name="CheckCircle2" size={20} />
            <span className="text-sm font-medium">Request sent successfully!</span>
          </div>
        }

      </div>
    </>);


};

export default MemberProfile;