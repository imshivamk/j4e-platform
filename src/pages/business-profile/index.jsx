import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import BusinessHeader from './components/BusinessHeader';
import AboutBusinessSection from './components/AboutBusinessSection';
import ServicesSection from './components/ServicesSection';
import FoundersSection from './components/FoundersSection';
import ContactBusinessSection from './components/ContactBusinessSection';
import BusinessStatsSection from './components/BusinessStatsSection';
import { profileService } from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { Loader2, AlertCircle } from 'lucide-react';

const BusinessProfile = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [businessData, setBusinessData] = useState(null);
  const [isOwner, setIsOwner] = useState(false);

  // Fetch business data
  useEffect(() => {
    const fetchBusinessData = async () => {
      if (!id) {
        setError('Business ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const business = await profileService?.getBusinessProfile(id);
        
        if (!business) {
          setError('Business not found');
          setLoading(false);
          return;
        }

        setBusinessData(business);
        
        // Check if current user is the owner
        if (user?.id && business?.ownerId === user?.id) {
          setIsOwner(true);
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching business data:', err);
        setError(err?.message || 'Failed to load business profile');
        setLoading(false);
      }
    };

    fetchBusinessData();
  }, [id, user?.id]);

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  const handleContact = () => {
    console.log('Opening contact dialog');
  };

  const handleViewFounder = (founderId) => {
    navigate(`/profile/${founderId}`);
  };

  const handleEditProfile = () => {
    // Navigate to edit profile or open edit modal
    // For now, navigate to user profile edit
    navigate('/user-profile');
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading business profile...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !businessData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Business Not Found</h2>
            <p className="text-muted-foreground mb-6">{error || 'The business profile you are looking for does not exist.'}</p>
            <Button onClick={() => navigate('/member-directory')}>Back to Directory</Button>
          </div>
        </div>
      </div>
    );
  }

  // Format business data for components
  const formattedBusinessData = {
    name: businessData?.name || 'Business Name',
    logo: businessData?.logoUrl || null, // Use null instead of empty string
    logoAlt: `${businessData?.name || 'Business'} logo`,
    coverImage: businessData?.coverImageUrl || null, // Use null instead of empty string
    coverImageAlt: `${businessData?.name || 'Business'} cover image`,
    memberSince: businessData?.createdAt ? new Date(businessData?.createdAt)?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '',
    yearsInService: businessData?.yearsInService || 0,
    turnoverRange: businessData?.annualTurnover ? `$${businessData?.annualTurnover}` : 'Not disclosed',
    employeeCount: businessData?.employeesCount ? `${businessData?.employeesCount}+` : 'Not disclosed',
    businessCategory: businessData?.category || 'Business',
    industry: businessData?.category || 'General',
    locations: businessData?.city && businessData?.state ? [`${businessData?.city}, ${businessData?.state}`] : [],
    about: businessData?.description || 'No description available',
    servicesProvided: [], // Services can be added as a separate feature
    founders: businessData?.owner ? [{
      id: businessData?.owner?.id,
      name: businessData?.owner?.fullName || 'Business Owner',
      role: businessData?.owner?.designation || 'Founder',
      image: businessData?.owner?.avatarUrl || null, // Use null instead of empty string
      imageAlt: `${businessData?.owner?.fullName || 'Owner'} profile picture`,
      isConnected: false
    }] : [],
    website: businessData?.website || '',
    email: businessData?.email || '',
    phone: businessData?.phone || '',
    linkedin: '', // Can be added if needed
    twitter: '', // Can be added if needed
    isVerified: businessData?.isVerified || false,
    showWebsite: !!businessData?.website,
    showEmail: !!businessData?.email,
    showPhone: !!businessData?.phone,
    showSocial: false
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {showSuccessMessage && (
        <div className="fixed top-20 right-4 z-50 bg-success text-success-foreground px-4 py-3 rounded-lg shadow-modal flex items-center gap-2 animate-slide-in">
          <Icon name="CheckCircle2" size={20} />
          <span className="text-sm font-medium">
            {isFollowing ? 'Following business!' : 'Unfollowed business'}
          </span>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <Icon name="ArrowLeft" size={16} />
          <span>Back to Directory</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <BusinessHeader
              business={formattedBusinessData}
              isFollowing={isFollowing}
              onFollow={handleFollow}
              onContact={handleContact}
              ownerId={businessData?.ownerId}
            />

            <AboutBusinessSection about={formattedBusinessData?.about} />

            {formattedBusinessData?.servicesProvided?.length > 0 && (
              <ServicesSection services={formattedBusinessData?.servicesProvided} />
            )}

            {formattedBusinessData?.founders?.length > 0 && (
              <FoundersSection
                founders={formattedBusinessData?.founders}
                onViewProfile={handleViewFounder}
              />
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-card rounded-lg shadow-card p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
              <div className="space-y-2">
                {isOwner ? (
                  <Button
                    variant="default"
                    fullWidth
                    iconName="Edit"
                    onClick={handleEditProfile}
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="default"
                      fullWidth
                      iconName="Mail"
                      onClick={handleContact}
                    >
                      Contact Business
                    </Button>
                    <Button
                      variant="outline"
                      fullWidth
                      iconName={isFollowing ? "UserCheck" : "UserPlus"}
                      onClick={handleFollow}
                    >
                      {isFollowing ? 'Following' : 'Follow Business'}
                    </Button>
                  </>
                )}
                <Button
                  variant="outline"
                  fullWidth
                  iconName="Share2"
                >
                  Share Profile
                </Button>
              </div>
            </div>

            <ContactBusinessSection
              contact={{
                website: formattedBusinessData?.website,
                email: formattedBusinessData?.email,
                phone: formattedBusinessData?.phone,
                linkedin: formattedBusinessData?.linkedin,
                twitter: formattedBusinessData?.twitter
              }}
              showWebsite={formattedBusinessData?.showWebsite}
              showEmail={formattedBusinessData?.showEmail}
              showPhone={formattedBusinessData?.showPhone}
              showSocial={formattedBusinessData?.showSocial}
            />

            <BusinessStatsSection />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessProfile;