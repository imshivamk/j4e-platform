import React, { useState, useEffect } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { heroBannerService } from '../../../services/heroBannerService';
import { getPlatformStats } from '../../../services/dashboardService';
import { useAuth } from '../../../context/AuthContext';

const HeroCarousel = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeEvents: 0,
    publishedBlogs: 0
  });

  useEffect(() => {
    loadBanners();
    loadStats();
  }, []);

  const loadBanners = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await heroBannerService?.getActiveBanners();
      setSlides(data);
    } catch (err) {
      console.error('Error loading hero banners:', err);
      setError('Failed to load banners');
      setSlides([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getPlatformStats();
      setStats({
        totalUsers: data?.totalUsers || 0,
        activeEvents: data?.activeEvents || 0,
        publishedBlogs: data?.publishedBlogs || 0
      });
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000) {
      return `${(num / 1000)?.toFixed(1)}k`;
    }
    return num > 0 ? num?.toString() : '0';
  };

  useEffect(() => {
    if (!isAutoPlaying || slides?.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides?.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, slides?.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides?.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides?.length) % slides?.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const handleCtaClick = (ctaAction) => {
    navigate(ctaAction);
  };

  const floatingCards = [
    { icon: 'Users', label: 'Active Profiles', count: formatNumber(stats?.totalUsers) },
    { icon: 'Calendar', label: 'Events', count: formatNumber(stats?.activeEvents) },
    { icon: 'BookOpen', label: 'Blogs', count: formatNumber(stats?.publishedBlogs) }
  ];

  if (loading) {
    return (
      <div className="relative w-full h-[700px] lg:h-[800px] bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error || slides?.length === 0) {
    return (
      <div className="relative w-full h-[700px] lg:h-[800px] bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white mb-4">{error || 'No banners available'}</p>
          <Button onClick={loadBanners} variant="secondary">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[700px] lg:h-[800px] overflow-hidden">
      {slides?.map((slide, index) => (
        <div
          key={slide?.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <div className="relative w-full h-full">
            <Image
              src={slide?.imageUrl}
              alt={slide?.imageAlt}
              className="w-full h-full object-cover"
              loading={index === 0 ? "eager" : "lazy"}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-purple-900/85 to-pink-900/80" />
            
            <div className="absolute inset-0 flex items-center">
              <div className="container mx-auto px-4 lg:px-8">
                <div className="max-w-4xl">
                  <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 text-white leading-tight animate-fade-in">
                    {slide?.title}
                  </h1>
                  <p className="text-xl lg:text-2xl mb-10 text-white/95 max-w-2xl leading-relaxed animate-fade-in">
                    {slide?.description}
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-fade-in">
                    {!user && (
                      <Button
                        variant="default"
                        size="lg"
                        onClick={() => navigate('/login')}
                        className="bg-white text-blue-600 hover:bg-gray-100 font-semibold px-8 py-6 text-lg shadow-2xl"
                      >
                        Join the Community
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => {
                        if (!user) {
                          navigate('/login');
                        } else {
                          navigate('/events');
                        }
                      }}
                      className="border-2 border-white text-white hover:bg-white/10 font-semibold px-8 py-6 text-lg backdrop-blur-sm"
                    >
                      Explore Events
                    </Button>
                  </div>

                  <div className="hidden lg:flex gap-6 animate-fade-in">
                    {floatingCards?.map((card, idx) => (
                      <div 
                        key={idx}
                        className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl hover:scale-105 transition-transform duration-300"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                            <Icon name={card?.icon} size={24} color="white" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-white">{card?.count}</div>
                            <div className="text-sm text-white/80">{card?.label}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
      
      <button
        onClick={prevSlide}
        className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center transition-all duration-300 border border-white/20"
        aria-label="Previous slide"
      >
        <Icon name="ChevronLeft" size={28} color="white" />
      </button>
      
      <button
        onClick={nextSlide}
        className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center transition-all duration-300 border border-white/20"
        aria-label="Next slide"
      >
        <Icon name="ChevronRight" size={28} color="white" />
      </button>
      
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
        {slides?.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'bg-white w-12' :'bg-white/40 hover:bg-white/60 w-3'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;