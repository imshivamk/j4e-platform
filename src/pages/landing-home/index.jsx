import React, { useEffect } from 'react';
import Header from '../../components/ui/Header';
import HeroCarousel from './components/HeroCarousel';
import StatsSection from './components/StatsSection';
import AboutSection from './components/AboutSection';
import HowItWorksSection from './components/HowItWorksSection';
import FeaturedMembers from './components/FeaturedMembers';
import SocialProofSection from './components/SocialProofSection';
import UpcomingEvents from './components/UpcomingEvents';
import CTASection from './components/CTASection';
import Footer from './components/Footer';
import { useAuth } from '../../context/AuthContext';
import PersonalizedUpcomingEvents from './components/PersonalizedUpcomingEvents';
import PersonalizedMemberDirectory from './components/PersonalizedMemberDirectory';
import PersonalizedLatestBlogs from './components/PersonalizedLatestBlogs';

const LandingHome = () => {
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <HeroCarousel />
        <StatsSection />
        <AboutSection />
        <HowItWorksSection />
        <FeaturedMembers />
        <SocialProofSection />
        <UpcomingEvents />
        <CTASection />
        
        {/* Personalized sections for logged-in users only */}
        {user && (
          <>
            <PersonalizedUpcomingEvents />
            <PersonalizedMemberDirectory />
            <PersonalizedLatestBlogs />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default LandingHome;